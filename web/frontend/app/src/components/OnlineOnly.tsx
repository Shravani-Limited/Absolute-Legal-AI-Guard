import React from 'react';
import { WifiOff } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { cn } from '@/lib/utils';

/**
 * OnlineOnly component
 * 
 * Disables children when offline and shows tooltip
 * 
 * Features:
 * - Disables interactive elements when offline
 * - Shows tooltip explaining why disabled
 * - Accessible with ARIA attributes
 * - Re-enables when connection restored
 * 
 * @example
 * ```tsx
 * <OnlineOnly>
 *   <Button onClick={handleSubmit}>Submit</Button>
 * </OnlineOnly>
 * ```
 */

export interface OnlineOnlyProps {
  /** Children to wrap */
  children: React.ReactElement;
  /** Custom offline message */
  message?: string;
  /** Whether to show tooltip */
  showTooltip?: boolean;
  /** Additional className */
  className?: string;
}

export const OnlineOnly: React.FC<OnlineOnlyProps> = ({
  children,
  message = 'This feature requires an internet connection',
  showTooltip = true,
  className,
}) => {
  const { isOffline } = useNetworkStatus({ showToasts: false });

  // Clone child and add disabled prop if offline
  const child = React.cloneElement(children, {
    disabled: isOffline || children.props.disabled,
    'aria-disabled': isOffline || children.props['aria-disabled'],
    className: cn(
      children.props.className,
      isOffline && 'opacity-50 cursor-not-allowed',
      className
    ),
  });

  if (!isOffline || !showTooltip) {
    return child;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{child}</TooltipTrigger>
        <TooltipContent>
          <div className="flex items-center gap-2">
            <WifiOff className="h-4 w-4" />
            <span>{message}</span>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

/**
 * Hook to check if feature should be disabled due to offline status
 * 
 * @example
 * ```tsx
 * const isDisabled = useOnlineOnly();
 * 
 * <Button disabled={isDisabled} onClick={handleSubmit}>
 *   Submit
 * </Button>
 * ```
 */
export function useOnlineOnly(): boolean {
  const { isOffline } = useNetworkStatus({ showToasts: false });
  return isOffline;
}
