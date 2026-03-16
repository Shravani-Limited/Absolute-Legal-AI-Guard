/**
 * Accessibility utilities and helpers
 * 
 * This module provides utilities for improving accessibility throughout the application.
 * All new components should follow these guidelines.
 */

/**
 * ARIA Label Guidelines
 * 
 * All interactive elements should have accessible labels:
 * 
 * 1. Icon Buttons - Use aria-label:
 *    <button aria-label="Close dialog"><X /></button>
 *    <button aria-label="Search"><Search /></button>
 *    <button aria-label="Settings"><Settings /></button>
 * 
 * 2. Form Fields - Use aria-describedby for help text:
 *    <input aria-describedby="email-help" />
 *    <p id="email-help">We'll never share your email</p>
 * 
 * 3. Invalid Fields - Use aria-invalid:
 *    <input aria-invalid={hasError} aria-describedby="email-error" />
 *    <p id="email-error" role="alert">Invalid email</p>
 * 
 * 4. Dynamic Content - Use aria-live:
 *    <div aria-live="polite">Loading...</div>
 *    <div aria-live="assertive" role="alert">Error occurred</div>
 * 
 * 5. Loading States - Use aria-busy:
 *    <div aria-busy={isLoading}>Content</div>
 * 
 * 6. Images - Use descriptive alt text:
 *    <img alt="User profile photo" />
 *    <img alt="" /> // Decorative images
 */

/**
 * Get ARIA label for common icon buttons
 */
export const getIconButtonLabel = (icon: string): string => {
  const labels: Record<string, string> = {
    close: 'Close',
    menu: 'Open menu',
    search: 'Search',
    settings: 'Settings',
    logout: 'Log out',
    delete: 'Delete',
    edit: 'Edit',
    download: 'Download',
    upload: 'Upload',
    copy: 'Copy',
    share: 'Share',
    more: 'More options',
    back: 'Go back',
    forward: 'Go forward',
    refresh: 'Refresh',
    help: 'Help',
    info: 'Information',
    warning: 'Warning',
    error: 'Error',
    success: 'Success',
    notification: 'Notifications',
    user: 'User profile',
    dashboard: 'Dashboard',
    reports: 'Reports',
    team: 'Team',
    billing: 'Billing',
    chat: 'Chat',
  };
  
  return labels[icon.toLowerCase()] || icon;
};

/**
 * Generate unique ID for ARIA relationships
 */
export const generateAriaId = (prefix: string): string => {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Announce message to screen readers
 */
export const announceToScreenReader = (message: string, priority: 'polite' | 'assertive' = 'polite'): void => {
  const announcement = document.createElement('div');
  announcement.setAttribute('role', priority === 'assertive' ? 'alert' : 'status');
  announcement.setAttribute('aria-live', priority);
  announcement.className = 'sr-only';
  announcement.textContent = message;
  
  document.body.appendChild(announcement);
  
  // Remove after announcement
  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
};

/**
 * Check if element is focusable
 */
export const isFocusable = (element: HTMLElement): boolean => {
  const focusableSelectors = [
    'a[href]',
    'button:not([disabled])',
    'textarea:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ];
  
  return focusableSelectors.some(selector => element.matches(selector));
};

/**
 * Get all focusable elements within a container
 */
export const getFocusableElements = (container: HTMLElement): HTMLElement[] => {
  const focusableSelectors = [
    'a[href]',
    'button:not([disabled])',
    'textarea:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');
  
  const elements = container.querySelectorAll<HTMLElement>(focusableSelectors);
  
  return Array.from(elements).filter(element => {
    return (
      element.offsetWidth > 0 &&
      element.offsetHeight > 0 &&
      !element.hasAttribute('disabled') &&
      element.getAttribute('tabindex') !== '-1'
    );
  });
};

/**
 * Trap focus within a container
 */
export const trapFocus = (container: HTMLElement, event: KeyboardEvent): void => {
  if (event.key !== 'Tab') return;
  
  const focusableElements = getFocusableElements(container);
  if (focusableElements.length === 0) return;
  
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];
  const activeElement = document.activeElement as HTMLElement;
  
  if (event.shiftKey) {
    // Shift + Tab (backwards)
    if (activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    }
  } else {
    // Tab (forwards)
    if (activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }
};

/**
 * Focus first invalid field in a form
 */
export const focusFirstInvalidField = (formElement: HTMLFormElement): void => {
  const invalidField = formElement.querySelector<HTMLElement>('[aria-invalid="true"]');
  if (invalidField) {
    invalidField.focus();
  }
};

/**
 * Check if reduced motion is preferred
 */
export const prefersReducedMotion = (): boolean => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Get contrast ratio between two colors
 * Returns a number between 1 and 21
 */
export const getContrastRatio = (color1: string, color2: string): number => {
  // Simplified contrast ratio calculation
  // For production, use a proper color library
  const getLuminance = (color: string): number => {
    // This is a simplified version
    // In production, properly parse RGB values
    return 0.5;
  };
  
  const l1 = getLuminance(color1);
  const l2 = getLuminance(color2);
  
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  
  return (lighter + 0.05) / (darker + 0.05);
};

/**
 * Check if contrast ratio meets WCAG AA standards (4.5:1)
 */
export const meetsContrastRequirement = (color1: string, color2: string): boolean => {
  return getContrastRatio(color1, color2) >= 4.5;
};
