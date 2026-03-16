import { useState, useEffect, useCallback } from 'react';

/**
 * Hook for detecting stale data
 * 
 * Features:
 * - Tracks when data was last fetched
 * - Determines if data is stale based on max age
 * - Provides refresh function
 * 
 * @example
 * ```tsx
 * const { isStale, markFresh, refresh } = useStaleData({
 *   maxAge: 5 * 60 * 1000, // 5 minutes
 *   onRefresh: fetchData,
 * });
 * 
 * return (
 *   <>
 *     <StaleDataBanner isStale={isStale} onRefresh={refresh} />
 *     <DataDisplay data={data} />
 *   </>
 * );
 * ```
 */

export interface UseStaleDataOptions {
  /** Maximum age in milliseconds before data is considered stale */
  maxAge: number;
  /** Callback to refresh data */
  onRefresh: () => void | Promise<void>;
  /** Whether to check staleness on mount */
  checkOnMount?: boolean;
  /** Whether to check staleness on window focus */
  checkOnFocus?: boolean;
}

export interface UseStaleDataReturn {
  /** Whether data is stale */
  isStale: boolean;
  /** Mark data as fresh (resets timer) */
  markFresh: () => void;
  /** Refresh data (calls onRefresh and marks fresh) */
  refresh: () => Promise<void>;
  /** Whether refresh is in progress */
  isRefreshing: boolean;
  /** Last fetch timestamp */
  lastFetch: number | null;
}

export function useStaleData(
  options: UseStaleDataOptions
): UseStaleDataReturn {
  const {
    maxAge,
    onRefresh,
    checkOnMount = true,
    checkOnFocus = true,
  } = options;

  const [lastFetch, setLastFetch] = useState<number | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Mark data as fresh
  const markFresh = useCallback(() => {
    const now = Date.now();
    setLastFetch(now);
    setIsStale(false);
  }, []);

  // Check if data is stale
  const checkStaleness = useCallback(() => {
    if (lastFetch === null) {
      setIsStale(true);
      return;
    }

    const age = Date.now() - lastFetch;
    setIsStale(age > maxAge);
  }, [lastFetch, maxAge]);

  // Refresh data
  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await onRefresh();
      markFresh();
    } catch (error) {
      console.error('Failed to refresh data:', error);
    } finally {
      setIsRefreshing(false);
    }
  }, [onRefresh, markFresh]);

  // Check staleness on mount
  useEffect(() => {
    if (checkOnMount) {
      checkStaleness();
    }
  }, [checkOnMount, checkStaleness]);

  // Check staleness periodically
  useEffect(() => {
    const interval = setInterval(checkStaleness, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [checkStaleness]);

  // Check staleness on window focus
  useEffect(() => {
    if (!checkOnFocus) return;

    const handleFocus = () => {
      checkStaleness();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [checkOnFocus, checkStaleness]);

  return {
    isStale,
    markFresh,
    refresh,
    isRefreshing,
    lastFetch,
  };
}
