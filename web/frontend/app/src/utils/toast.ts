/**
 * Toast Utility Functions
 * 
 * Provides convenient wrapper functions for displaying toast notifications
 * with consistent configuration across the application.
 * 
 * Requirements: 7.1, 7.2, 7.3, 7.4
 */

import { toast } from "sonner"

/**
 * Options for toast notifications
 */
export interface ToastOptions {
  /** Main title/message of the toast */
  title: string
  /** Optional description providing additional context */
  description?: string
  /** Optional action button */
  action?: {
    label: string
    onClick: () => void
  }
  /** Optional custom duration in milliseconds (overrides defaults) */
  duration?: number
}

/**
 * Display a success toast notification
 * 
 * Auto-dismisses after 3 seconds by default.
 * Displays with a checkmark icon.
 * 
 * @param options - Toast configuration options
 * 
 * @example
 * ```typescript
 * showSuccessToast({
 *   title: "Profile updated",
 *   description: "Your changes have been saved successfully."
 * })
 * ```
 * 
 * @example
 * ```typescript
 * showSuccessToast({
 *   title: "File uploaded",
 *   description: "Your document is now available.",
 *   action: {
 *     label: "View",
 *     onClick: () => navigate('/documents')
 *   }
 * })
 * ```
 * 
 * Requirement: 7.1 - Success actions show success toasts with checkmark icon
 */
export function showSuccessToast(options: ToastOptions): void {
  const { title, description, action, duration = 3000 } = options

  toast.success(title, {
    description,
    action,
    duration,
  })
}

/**
 * Display an error toast notification
 * 
 * Auto-dismisses after 5 seconds by default.
 * Displays with an X icon.
 * 
 * @param options - Toast configuration options
 * 
 * @example
 * ```typescript
 * showErrorToast({
 *   title: "Failed to save",
 *   description: "Please try again or contact support."
 * })
 * ```
 * 
 * @example
 * ```typescript
 * showErrorToast({
 *   title: "Network error",
 *   description: "Unable to connect to the server.",
 *   action: {
 *     label: "Retry",
 *     onClick: () => retryOperation()
 *   }
 * })
 * ```
 * 
 * Requirement: 7.2 - Failed actions show error toasts with X icon
 */
export function showErrorToast(options: ToastOptions): void {
  const { title, description, action, duration = 5000 } = options

  toast.error(title, {
    description,
    action,
    duration,
  })
}

/**
 * Display a warning toast notification
 * 
 * Auto-dismisses after 4 seconds by default.
 * Displays with a warning triangle icon.
 * 
 * @param options - Toast configuration options
 * 
 * @example
 * ```typescript
 * showWarningToast({
 *   title: "Action required",
 *   description: "Please review your settings before continuing."
 * })
 * ```
 * 
 * @example
 * ```typescript
 * showWarningToast({
 *   title: "Storage almost full",
 *   description: "You have used 90% of your storage quota.",
 *   action: {
 *     label: "Upgrade",
 *     onClick: () => navigate('/billing')
 *   }
 * })
 * ```
 * 
 * Requirement: 7.4 - Warnings show warning toasts with warning icon
 */
export function showWarningToast(options: ToastOptions): void {
  const { title, description, action, duration = 4000 } = options

  toast.warning(title, {
    description,
    action,
    duration,
  })
}

/**
 * Display an info toast notification
 * 
 * Auto-dismisses after 3 seconds by default.
 * Displays with an info icon.
 * 
 * @param options - Toast configuration options
 * 
 * @example
 * ```typescript
 * showInfoToast({
 *   title: "New feature available",
 *   description: "Check out the latest updates in settings."
 * })
 * ```
 * 
 * @example
 * ```typescript
 * showInfoToast({
 *   title: "Maintenance scheduled",
 *   description: "System will be down for 1 hour tonight.",
 *   action: {
 *     label: "Details",
 *     onClick: () => window.open('/maintenance-info')
 *   }
 * })
 * ```
 * 
 * Requirement: 7.3 - Info messages show info toasts with info icon
 */
export function showInfoToast(options: ToastOptions): void {
  const { title, description, action, duration = 3000 } = options

  toast.info(title, {
    description,
    action,
    duration,
  })
}
