import React from 'react';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * StaleDataBanner component
 * 
 * Displays banner when data is stale with refresh button
 * 
 * Features:
 * - Shows when data is stale
 * - Refresh button to fetch latest data
 * - Loading state during refresh
 * - Accessible with ARIA attributes
 * 
 * @example
 * ```tsx
 * <StaleDataBanner
 *   isStale={isDataStale}
 *   onRefresh={handleRefresh}
 *   isRefreshing={isLoading}
 * />
 * ```
 */

export interface StaleDataBannerProps {
  /** Whether data is stale */
  isStale: boolean;
  /** Callback to refresh data */
  onRefresh: () => void | Promise<void>;
  /** Whether refresh is in progress */
  isRefreshing?: boolean;
  /** Custom stale message */
  message?: string;
  /** Additional className */
  className?: string;
  /** Variant of alert */
  variant?: 'default' | 'destructive';
}

export const StaleDataBanner: React.FC<StaleDataBannerProps> = ({
  isStale,
  onRefresh,
  isRefreshing = false,
  message = 'This data may be outdated. Refresh to see the latest information.',
  className,
  variant = 'default',
}) => {
  if (!isStale) {
    return null;
  }

  return (
    <Alert
      variant={variant}
      className={cn('mb-4', className)}
      role="status"
      aria-live="polite"
    >
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Data May Be Outdated</AlertTitle>
      <AlertDescription className="flex items-center justify-between gap-4">
        <span>{message}</span>
        <Button
          onClick={onRefresh}
          disabled={isRefreshing}
          size="sm"
          variant="outline"
          className="flex-shrink-0"
        >
          <RefreshCw
            className={cn('h-4 w-4 mr-2', isRefreshing && 'animate-spin')}
          />
          {isRefreshing ? 'Refreshing...' : 'Refresh'}
        </Button>
      </AlertDescription>
    </Alert>
  );
};
