import React from 'react';
import { cn } from '@/lib/utils';

/**
 * ChartTooltip component
 * 
 * Custom tooltip for Recharts with glassmorphism styling
 * 
 * Features:
 * - Shows exact values on hover
 * - Glassmorphism design
 * - Accessible with ARIA attributes
 * - Customizable content
 * 
 * @example
 * ```tsx
 * <AreaChart data={data}>
 *   <Tooltip content={<ChartTooltip />} />
 * </AreaChart>
 * ```
 */

export interface ChartTooltipProps {
  /** Whether tooltip is active */
  active?: boolean;
  /** Payload data from chart */
  payload?: any[];
  /** Label for the data point */
  label?: string;
  /** Custom formatter for values */
  formatter?: (value: any, name: string) => [string, string];
  /** Additional className */
  className?: string;
}

export const ChartTooltip: React.FC<ChartTooltipProps> = ({
  active,
  payload,
  label,
  formatter,
  className,
}) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        'glass rounded-lg p-3 shadow-lg border border-slate-700/50',
        'backdrop-blur-xl',
        className
      )}
      role="tooltip"
    >
      {label && (
        <p className="text-sm font-semibold text-foreground mb-2">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, index) => {
          const [formattedValue, formattedName] = formatter
            ? formatter(entry.value, entry.name)
            : [entry.value, entry.name];

          return (
            <div key={index} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: entry.color }}
                  aria-hidden="true"
                />
                <span className="text-sm text-muted-foreground">
                  {formattedName}
                </span>
              </div>
              <span className="text-sm font-medium text-foreground">
                {formattedValue}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
