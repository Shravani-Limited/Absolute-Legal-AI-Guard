import React from 'react';
import { WifiOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { cn } from '@/lib/utils';

/**
 * OfflineIndicator component
 * 
 * Displays offline badge in navigation when disconnected
 * 
 * Features:
 * - Shows when offline
 * - Hides when online
 * - Accessible with ARIA attributes
 * 
 * @example
 * ```tsx
 * <nav>
 *   <OfflineIndicator />
 * </nav>
 * ```
 */

export interface OfflineIndicatorProps {
  /** Additional className */
  className?: string;
  /** Whether to show text label */
  showLabel?: boolean;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  className,
  showLabel = true,
}) => {
  const { isOffline } = useNetworkStatus({ showToasts: false });

  if (!isOffline) {
    return null;
  }

  return (
    <Badge
      variant="destructive"
      className={cn('flex items-center gap-2', className)}
      role="status"
      aria-live="polite"
      aria-label="You are currently offline"
    >
      <WifiOff className="h-3 w-3" aria-hidden="true" />
      {showLabel && <span>Offline</span>}
    </Badge>
  );
};
