import { useState, useCallback, useEffect, useRef } from 'react';
import { z, ZodSchema } from 'zod';

/**
 * Hook for real-time form validation with debouncing
 * 
 * Features:
 * - 500ms debounce on field validation
 * - Validates on blur and on change (debounced)
 * - Clears errors when field becomes valid
 * - Tracks touched fields
 * - Focus first invalid field on submit
 * 
 * @example
 * ```tsx
 * const schema = z.object({
 *   email: z.string().email('Invalid email address'),
 *   password: z.string().min(8, 'Password must be at least 8 characters'),
 * });
 * 
 * const { values, errors, touched, handleChange, handleBlur, handleSubmit, isValid } = 
 *   useFormValidation(schema, { email: '', password: '' });
 * ```
 */

export interface ValidationError {
  field: string;
  message: string;
}

export interface UseFormValidationOptions<T> {
  /** Initial form values */
  initialValues: T;
  /** Zod validation schema */
  schema: ZodSchema<T>;
  /** Callback when form is submitted and valid */
  onSubmit: (values: T) => void | Promise<void>;
  /** Debounce delay in milliseconds (default: 500) */
  debounceMs?: number;
}

export interface UseFormValidationReturn<T> {
  /** Current form values */
  values: T;
  /** Validation errors by field name */
  errors: Record<string, string>;
  /** Touched fields */
  touched: Record<string, boolean>;
  /** Whether form is currently submitting */
  isSubmitting: boolean;
  /** Whether all fields are valid */
  isValid: boolean;
  /** Handle field change with debounced validation */
  handleChange: (field: keyof T) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  /** Handle field blur (immediate validation) */
  handleBlur: (field: keyof T) => () => void;
  /** Handle form submission */
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  /** Set a specific field value */
  setValue: (field: keyof T, value: any) => void;
  /** Set a specific field error */
  setError: (field: keyof T, message: string) => void;
  /** Clear a specific field error */
  clearError: (field: keyof T) => void;
  /** Reset form to initial values */
  reset: () => void;
}

export function useFormValidation<T extends Record<string, any>>({
  initialValues,
  schema,
  onSubmit,
  debounceMs = 500,
}: UseFormValidationOptions<T>): UseFormValidationReturn<T> {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Refs for debouncing
  const debounceTimers = useRef<Record<string, NodeJS.Timeout>>({});
  const fieldRefs = useRef<Record<string, HTMLElement>>({});

  /**
   * Validate a single field
   */
  const validateField = useCallback(
    (field: keyof T, value: any): string | null => {
      try {
        // Create a partial schema for just this field
        const fieldSchema = (schema as any).shape[field];
        if (fieldSchema) {
          fieldSchema.parse(value);
        }
        return null;
      } catch (error) {
        if (error instanceof z.ZodError) {
          return error.errors[0]?.message || 'Invalid value';
        }
        return 'Validation error';
      }
    },
    [schema]
  );

  /**
   * Validate all fields
   */
  const validateAll = useCallback((): boolean => {
    try {
      schema.parse(values);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          const field = err.path[0] as string;
          if (field && !newErrors[field]) {
            newErrors[field] = err.message;
          }
        });
        setErrors(newErrors);
        return false;
      }
      return false;
    }
  }, [schema, values]);

  /**
   * Handle field change with debounced validation
   */
  const handleChange = useCallback(
    (field: keyof T) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = e.target.value;
      
      // Store ref to the field element
      fieldRefs.current[field as string] = e.target;
      
      // Update value immediately
      setValues((prev) => ({ ...prev, [field]: value }));

      // Clear existing debounce timer
      if (debounceTimers.current[field as string]) {
        clearTimeout(debounceTimers.current[field as string]);
      }

      // Set new debounce timer for validation
      debounceTimers.current[field as string] = setTimeout(() => {
        const error = validateField(field, value);
        setErrors((prev) => {
          const newErrors = { ...prev };
          if (error) {
            newErrors[field as string] = error;
          } else {
            delete newErrors[field as string];
          }
          return newErrors;
        });
      }, debounceMs);
    },
    [validateField, debounceMs]
  );

  /**
   * Handle field blur (immediate validation)
   */
  const handleBlur = useCallback(
    (field: keyof T) => () => {
      // Mark field as touched
      setTouched((prev) => ({ ...prev, [field]: true }));

      // Clear debounce timer and validate immediately
      if (debounceTimers.current[field as string]) {
        clearTimeout(debounceTimers.current[field as string]);
      }

      const error = validateField(field, values[field]);
      setErrors((prev) => {
        const newErrors = { ...prev };
        if (error) {
          newErrors[field as string] = error;
        } else {
          delete newErrors[field as string];
        }
        return newErrors;
      });
    },
    [validateField, values]
  );

  /**
   * Handle form submission
   */
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      // Clear all debounce timers
      Object.values(debounceTimers.current).forEach(clearTimeout);

      // Mark all fields as touched
      const allTouched = Object.keys(values).reduce(
        (acc, key) => ({ ...acc, [key]: true }),
        {}
      );
      setTouched(allTouched);

      // Validate all fields
      const isValid = validateAll();

      if (!isValid) {
        // Focus first invalid field
        const firstErrorField = Object.keys(errors)[0];
        if (firstErrorField && fieldRefs.current[firstErrorField]) {
          fieldRefs.current[firstErrorField].focus();
        }
        return;
      }

      // Submit form
      setIsSubmitting(true);
      try {
        await onSubmit(values);
      } catch (error) {
        console.error('Form submission error:', error);
      } finally {
        setIsSubmitting(false);
      }
    },
    [values, errors, validateAll, onSubmit]
  );

  /**
   * Set a specific field value
   */
  const setValue = useCallback((field: keyof T, value: any) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  }, []);

  /**
   * Set a specific field error
   */
  const setError = useCallback((field: keyof T, message: string) => {
    setErrors((prev) => ({ ...prev, [field as string]: message }));
  }, []);

  /**
   * Clear a specific field error
   */
  const clearError = useCallback((field: keyof T) => {
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[field as string];
      return newErrors;
    });
  }, []);

  /**
   * Reset form to initial values
   */
  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  }, [initialValues]);

  // Cleanup debounce timers on unmount
  useEffect(() => {
    return () => {
      Object.values(debounceTimers.current).forEach(clearTimeout);
    };
  }, []);

  // Check if form is valid
  const isValid = Object.keys(errors).length === 0;

  return {
    values,
    errors,
    touched,
    isSubmitting,
    isValid,
    handleChange,
    handleBlur,
    handleSubmit,
    setValue,
    setError,
    clearError,
    reset,
  };
}
