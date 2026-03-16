import React from 'react';
import { Check, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

/**
 * Enhanced FormField component with validation display
 * 
 * Features:
 * - Inline error messages below fields
 * - Success indicators (green checkmark) for valid fields
 * - Help text for field guidance
 * - Support for input and textarea
 * - Accessible with ARIA attributes
 * 
 * @example
 * ```tsx
 * <FormField
 *   name="email"
 *   label="Email Address"
 *   type="email"
 *   value={email}
 *   onChange={(e) => setEmail(e.target.value)}
 *   error="Please enter a valid email address"
 *   helpText="We'll never share your email"
 * />
 * ```
 */

export interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  /** Field name for form identification */
  name: string;
  /** Label text displayed above the field */
  label: string;
  /** Input type (text, email, password, etc.) */
  type?: string;
  /** Error message to display below field */
  error?: string;
  /** Help text to display below field */
  helpText?: string;
  /** Whether the field is valid (shows success indicator) */
  isValid?: boolean;
  /** Whether to use textarea instead of input */
  multiline?: boolean;
  /** Number of rows for textarea */
  rows?: number;
  /** Additional className for the container */
  containerClassName?: string;
}

export const FormField = React.forwardRef<HTMLInputElement | HTMLTextAreaElement, FormFieldProps>(
  (
    {
      name,
      label,
      type = 'text',
      error,
      helpText,
      isValid,
      multiline = false,
      rows = 4,
      containerClassName,
      className,
      ...props
    },
    ref
  ) => {
    const hasError = !!error;
    const showSuccess = isValid && !hasError && props.value;
    const helpTextId = `${name}-help`;
    const errorId = `${name}-error`;

    return (
      <div className={cn('space-y-2', containerClassName)}>
        <Label htmlFor={name} className="text-sm font-medium">
          {label}
        </Label>
        
        <div className="relative">
          {multiline ? (
            <Textarea
              id={name}
              name={name}
              rows={rows}
              className={cn(
                'w-full',
                hasError && 'border-red-500 focus-visible:ring-red-500',
                showSuccess && 'border-green-500 focus-visible:ring-green-500',
                className
              )}
              aria-invalid={hasError}
              aria-describedby={
                hasError ? errorId : helpText ? helpTextId : undefined
              }
              ref={ref as React.Ref<HTMLTextAreaElement>}
              {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
            />
          ) : (
            <Input
              id={name}
              name={name}
              type={type}
              className={cn(
                'w-full pr-10',
                hasError && 'border-red-500 focus-visible:ring-red-500',
                showSuccess && 'border-green-500 focus-visible:ring-green-500',
                className
              )}
              aria-invalid={hasError}
              aria-describedby={
                hasError ? errorId : helpText ? helpTextId : undefined
              }
              ref={ref as React.Ref<HTMLInputElement>}
              {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
            />
          )}
          
          {/* Success indicator */}
          {showSuccess && !multiline && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <Check className="h-5 w-5 text-green-500" aria-hidden="true" />
            </div>
          )}
          
          {/* Error indicator */}
          {hasError && !multiline && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <AlertCircle className="h-5 w-5 text-red-500" aria-hidden="true" />
            </div>
          )}
        </div>

        {/* Error message */}
        {hasError && (
          <p
            id={errorId}
            className="text-sm text-red-500 flex items-center gap-1"
            role="alert"
          >
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            {error}
          </p>
        )}

        {/* Help text */}
        {!hasError && helpText && (
          <p id={helpTextId} className="text-sm text-muted-foreground">
            {helpText}
          </p>
        )}
      </div>
    );
  }
);

FormField.displayName = 'FormField';
