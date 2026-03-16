import { useState, useEffect } from 'react';
import { showSuccessToast, showWarningToast } from '@/utils/toast';

/**
 * Hook for network status detection
 * 
 * Features:
 * - Listens to online/offline events
 * - Shows toast notifications on status change
 * - Provides current network status
 * 
 * @example
 * ```tsx
 * const { isOnline, isOffline } = useNetworkStatus();
 * 
 * if (isOffline) {
 *   return <OfflineIndicator />;
 * }
 * ```
 */

export interface UseNetworkStatusOptions {
  /** Whether to show toast notifications on status change */
  showToasts?: boolean;
  /** Custom offline message */
  offlineMessage?: string;
  /** Custom online message */
  onlineMessage?: string;
}

export interface UseNetworkStatusReturn {
  /** Whether the user is online */
  isOnline: boolean;
  /** Whether the user is offline */
  isOffline: boolean;
  /** Manually check network status */
  checkStatus: () => boolean;
}

export function useNetworkStatus(
  options: UseNetworkStatusOptions = {}
): UseNetworkStatusReturn {
  const {
    showToasts = true,
    offlineMessage = 'You are offline. Some features may be unavailable.',
    onlineMessage = 'You are back online!',
  } = options;

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const checkStatus = () => {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  };

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (showToasts) {
        showSuccessToast({
          title: 'Connection Restored',
          description: onlineMessage,
        });
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      if (showToasts) {
        showWarningToast({
          title: 'Connection Lost',
          description: offlineMessage,
          duration: 0, // Don't auto-dismiss
        });
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [showToasts, offlineMessage, onlineMessage]);

  return {
    isOnline,
    isOffline: !isOnline,
    checkStatus,
  };
}
