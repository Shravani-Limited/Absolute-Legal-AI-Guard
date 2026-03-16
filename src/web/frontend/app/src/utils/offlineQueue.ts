/**
 * Offline Queue Utilities
 * 
 * Queue form submissions and requests when offline, retry when online
 */

import { showSuccessToast, showErrorToast } from './toast';

export interface QueuedRequest {
  /** Unique ID for the request */
  id: string;
  /** URL to request */
  url: string;
  /** Request options */
  options: RequestInit;
  /** Timestamp when queued */
  timestamp: number;
  /** Number of retry attempts */
  retries: number;
  /** Request metadata */
  metadata?: {
    type?: string;
    description?: string;
  };
}

const QUEUE_KEY = 'offline:queue';
const MAX_RETRIES = 3;

/**
 * Get queued requests from localStorage
 */
function getQueue(): QueuedRequest[] {
  try {
    const queue = localStorage.getItem(QUEUE_KEY);
    return queue ? JSON.parse(queue) : [];
  } catch (error) {
    console.error('Failed to load offline queue:', error);
    return [];
  }
}

/**
 * Save queue to localStorage
 */
function saveQueue(queue: QueuedRequest[]): void {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch (error) {
    console.error('Failed to save offline queue:', error);
  }
}

/**
 * Add request to offline queue
 * 
 * @param url - URL to request
 * @param options - Request options
 * @param metadata - Optional metadata
 * @returns Request ID
 * 
 * @example
 * ```ts
 * const id = queueRequest('/api/submit', {
 *   method: 'POST',
 *   body: JSON.stringify(formData),
 * }, {
 *   type: 'form-submission',
 *   description: 'Contact form submission',
 * });
 * ```
 */
export function queueRequest(
  url: string,
  options: RequestInit,
  metadata?: QueuedRequest['metadata']
): string {
  const queue = getQueue();
  const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  const request: QueuedRequest = {
    id,
    url,
    options,
    timestamp: Date.now(),
    retries: 0,
    metadata,
  };
  
  queue.push(request);
  saveQueue(queue);
  
  return id;
}

/**
 * Remove request from queue
 */
function removeFromQueue(id: string): void {
  const queue = getQueue();
  const filtered = queue.filter((req) => req.id !== id);
  saveQueue(filtered);
}

/**
 * Process a single queued request
 */
async function processRequest(request: QueuedRequest): Promise<boolean> {
  try {
    const response = await fetch(request.url, request.options);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    // Success - remove from queue
    removeFromQueue(request.id);
    
    if (request.metadata?.description) {
      showSuccessToast({
        title: 'Request Completed',
        description: request.metadata.description,
      });
    }
    
    return true;
  } catch (error) {
    console.error('Failed to process queued request:', error);
    
    // Increment retry count
    const queue = getQueue();
    const index = queue.findIndex((req) => req.id === request.id);
    
    if (index !== -1) {
      queue[index].retries += 1;
      
      // Remove if max retries exceeded
      if (queue[index].retries >= MAX_RETRIES) {
        queue.splice(index, 1);
        
        showErrorToast({
          title: 'Request Failed',
          description: request.metadata?.description
            ? `${request.metadata.description} failed after ${MAX_RETRIES} attempts.`
            : 'A queued request failed after multiple attempts.',
        });
      }
      
      saveQueue(queue);
    }
    
    return false;
  }
}

/**
 * Process all queued requests
 * 
 * @returns Number of successfully processed requests
 * 
 * @example
 * ```ts
 * // When connection is restored
 * window.addEventListener('online', async () => {
 *   const processed = await processQueue();
 *   console.log(`Processed ${processed} queued requests`);
 * });
 * ```
 */
export async function processQueue(): Promise<number> {
  const queue = getQueue();
  
  if (queue.length === 0) {
    return 0;
  }
  
  let successCount = 0;
  
  // Process requests sequentially
  for (const request of queue) {
    const success = await processRequest(request);
    if (success) {
      successCount += 1;
    }
  }
  
  return successCount;
}

/**
 * Get number of queued requests
 */
export function getQueueLength(): number {
  return getQueue().length;
}

/**
 * Clear all queued requests
 */
export function clearQueue(): void {
  localStorage.removeItem(QUEUE_KEY);
}

/**
 * Get all queued requests
 */
export function getQueuedRequests(): QueuedRequest[] {
  return getQueue();
}

/**
 * Hook up automatic queue processing when online
 * Call this once in your app initialization
 * 
 * @example
 * ```ts
 * // In App.tsx or main.tsx
 * useEffect(() => {
 *   const cleanup = setupOfflineQueue();
 *   return cleanup;
 * }, []);
 * ```
 */
export function setupOfflineQueue(): () => void {
  const handleOnline = async () => {
    const processed = await processQueue();
    
    if (processed > 0) {
      showSuccessToast({
        title: 'Synced',
        description: `${processed} queued ${processed === 1 ? 'request' : 'requests'} processed successfully.`,
      });
    }
  };
  
  window.addEventListener('online', handleOnline);
  
  // Process queue on initialization if online
  if (navigator.onLine) {
    processQueue();
  }
  
  return () => {
    window.removeEventListener('online', handleOnline);
  };
}
