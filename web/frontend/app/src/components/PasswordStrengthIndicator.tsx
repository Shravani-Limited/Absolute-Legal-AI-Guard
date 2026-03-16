import React, { useMemo } from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Password strength indicator component
 * 
 * Features:
 * - Visual indicator showing password strength (weak, medium, strong)
 * - Updates in real-time as user types
 * - Shows requirements checklist (8 chars, uppercase, lowercase, number)
 * - Color coding (red, yellow, green)
 * - Accessible with ARIA attributes
 * 
 * @example
 * ```tsx
 * <PasswordStrengthIndicator password={password} />
 * ```
 */

export interface PasswordStrengthIndicatorProps {
  /** Password value to evaluate */
  password: string;
  /** Additional className for the container */
  className?: string;
  /** Whether to show the requirements checklist */
  showRequirements?: boolean;
}

export interface PasswordRequirement {
  label: string;
  met: boolean;
  test: (password: string) => boolean;
}

export type PasswordStrength = 'weak' | 'medium' | 'strong' | 'none';

/**
 * Calculate password strength based on requirements
 */
export function calculatePasswordStrength(password: string): {
  strength: PasswordStrength;
  score: number;
  requirements: PasswordRequirement[];
} {
  if (!password) {
    return {
      strength: 'none',
      score: 0,
      requirements: [],
    };
  }

  const requirements: PasswordRequirement[] = [
    {
      label: 'At least 8 characters',
      met: password.length >= 8,
      test: (pwd) => pwd.length >= 8,
    },
    {
      label: 'Contains uppercase letter',
      met: /[A-Z]/.test(password),
      test: (pwd) => /[A-Z]/.test(pwd),
    },
    {
      label: 'Contains lowercase letter',
      met: /[a-z]/.test(password),
      test: (pwd) => /[a-z]/.test(pwd),
    },
    {
      label: 'Contains number',
      met: /\d/.test(password),
      test: (pwd) => /\d/.test(pwd),
    },
  ];

  const metCount = requirements.filter((req) => req.met).length;
  const score = (metCount / requirements.length) * 100;

  let strength: PasswordStrength;
  if (metCount === 0) {
    strength = 'weak';
  } else if (metCount <= 2) {
    strength = 'weak';
  } else if (metCount === 3) {
    strength = 'medium';
  } else {
    strength = 'strong';
  }

  return { strength, score, requirements };
}

export const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({
  password,
  className,
  showRequirements = true,
}) => {
  const { strength, score, requirements } = useMemo(
    () => calculatePasswordStrength(password),
    [password]
  );

  if (!password) {
    return null;
  }

  const strengthConfig = {
    weak: {
      label: 'Weak',
      color: 'bg-red-500',
      textColor: 'text-red-500',
    },
    medium: {
      label: 'Medium',
      color: 'bg-yellow-500',
      textColor: 'text-yellow-500',
    },
    strong: {
      label: 'Strong',
      color: 'bg-green-500',
      textColor: 'text-green-500',
    },
    none: {
      label: '',
      color: 'bg-gray-500',
      textColor: 'text-gray-500',
    },
  };

  const config = strengthConfig[strength];

  return (
    <div className={cn('space-y-2', className)}>
      {/* Strength bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Password strength:</span>
          <span className={cn('font-medium', config.textColor)}>
            {config.label}
          </span>
        </div>
        <div className="h-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className={cn('h-full transition-all duration-300', config.color)}
            style={{ width: `${score}%` }}
            role="progressbar"
            aria-valuenow={score}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Password strength: ${config.label}`}
          />
        </div>
      </div>

      {/* Requirements checklist */}
      {showRequirements && (
        <div className="space-y-1">
          {requirements.map((requirement, index) => (
            <div
              key={index}
              className="flex items-center gap-2 text-sm"
            >
              {requirement.met ? (
                <Check className="h-4 w-4 text-green-500 flex-shrink-0" aria-hidden="true" />
              ) : (
                <X className="h-4 w-4 text-gray-400 flex-shrink-0" aria-hidden="true" />
              )}
              <span
                className={cn(
                  'transition-colors',
                  requirement.met ? 'text-green-500' : 'text-muted-foreground'
                )}
              >
                {requirement.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
