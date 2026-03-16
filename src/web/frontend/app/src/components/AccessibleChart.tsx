import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/EmptyState';
import { HelpPopover } from '@/components/HelpPopover';
import { generateChartAriaLabel, generateChartDescription } from '@/utils/chartAccessibility';
import { cn } from '@/lib/utils';

/**
 * AccessibleChart component
 * 
 * Wrapper for charts with accessibility features and empty states
 * 
 * Features:
 * - ARIA labels with data summary
 * - Detailed descriptions for screen readers
 * - Empty state when no data
 * - Optional help popover
 * - Responsive sizing
 * 
 * @example
 * ```tsx
 * <AccessibleChart
 *   title="Monthly Revenue"
 *   description="Revenue trends over the past year"
 *   data={revenueData}
 *   dataKey="revenue"
 *   labelKey="month"
 *   helpContent="This chart shows your monthly revenue..."
 * >
 *   <AreaChart data={revenueData}>
 *     <Area dataKey="revenue" />
 *   </AreaChart>
 * </AccessibleChart>
 * ```
 */

export interface AccessibleChartProps {
  /** Chart title */
  title: string;
  /** Chart description */
  description?: string;
  /** Chart data */
  data: any[];
  /** Key to extract values from data */
  dataKey: string;
  /** Key to extract labels from data */
  labelKey: string;
  /** Chart component */
  children: React.ReactNode;
  /** Help content for popover */
  helpContent?: React.ReactNode;
  /** Additional className */
  className?: string;
  /** Empty state variant */
  emptyVariant?: 'reports' | 'team' | 'billing' | 'search' | 'generic';
  /** Empty state action */
  emptyAction?: {
    label: string;
    onClick: () => void;
  };
}

export const AccessibleChart: React.FC<AccessibleChartProps> = ({
  title,
  description,
  data,
  dataKey,
  labelKey,
  children,
  helpContent,
  className,
  emptyVariant = 'generic',
  emptyAction,
}) => {
  const hasData = data && data.length > 0;
  const ariaLabel = generateChartAriaLabel(title, data, dataKey);
  const ariaDescription = generateChartDescription(data, dataKey, labelKey);

  return (
    <Card className={cn('w-full', className)}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <CardTitle>{title}</CardTitle>
              {helpContent && (
                <HelpPopover
                  title={title}
                  content={helpContent}
                />
              )}
            </div>
            {description && (
              <CardDescription className="mt-1.5">
                {description}
              </CardDescription>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {hasData ? (
          <div
            role="img"
            aria-label={ariaLabel}
            aria-describedby={`${title.replace(/\s+/g, '-').toLowerCase()}-description`}
            className="w-full h-[300px] md:h-[400px]"
          >
            {children}
            <div
              id={`${title.replace(/\s+/g, '-').toLowerCase()}-description`}
              className="sr-only"
            >
              {ariaDescription}
            </div>
          </div>
        ) : (
          <EmptyState
            variant={emptyVariant}
            title="No Data Available"
            description="There is no data to display for this chart yet."
            action={emptyAction}
          />
        )}
      </CardContent>
    </Card>
  );
};
