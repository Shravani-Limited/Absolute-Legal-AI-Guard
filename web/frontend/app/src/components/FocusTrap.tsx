import React, { useEffect, useRef } from 'react';

/**
 * FocusTrap component
 * 
 * Traps keyboard focus within active modals/dialogs
 * Returns focus to trigger element on close
 * 
 * Features:
 * - Traps Tab and Shift+Tab within container
 * - Returns focus to trigger element when deactivated
 * - Automatically focuses first focusable element
 * - Handles dynamic content changes
 * 
 * @example
 * ```tsx
 * <FocusTrap active={isModalOpen} returnFocus>
 *   <div>
 *     <button>First</button>
 *     <button>Second</button>
 *   </div>
 * </FocusTrap>
 * ```
 */

export interface FocusTrapProps {
  /** Content to trap focus within */
  children: React.ReactNode;
  /** Whether the focus trap is active */
  active: boolean;
  /** Whether to return focus to trigger element on deactivate */
  returnFocus?: boolean;
  /** Additional className for the container */
  className?: string;
}

const FOCUSABLE_ELEMENTS = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export const FocusTrap: React.FC<FocusTrapProps> = ({
  children,
  active,
  returnFocus = true,
  className,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!active) return;

    // Store the currently focused element
    previousActiveElement.current = document.activeElement as HTMLElement;

    // Focus the first focusable element in the container
    const focusableElements = getFocusableElements();
    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    }

    // Return focus when deactivated
    return () => {
      if (returnFocus && previousActiveElement.current) {
        previousActiveElement.current.focus();
      }
    };
  }, [active, returnFocus]);

  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      const focusableElements = getFocusableElements();
      if (focusableElements.length === 0) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;

      // Shift + Tab (backwards)
      if (e.shiftKey) {
        if (activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      }
      // Tab (forwards)
      else {
        if (activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [active]);

  const getFocusableElements = (): HTMLElement[] => {
    if (!containerRef.current) return [];
    
    const elements = containerRef.current.querySelectorAll<HTMLElement>(
      FOCUSABLE_ELEMENTS
    );
    
    return Array.from(elements).filter((element) => {
      // Filter out elements that are not visible
      return (
        element.offsetWidth > 0 &&
        element.offsetHeight > 0 &&
        !element.hasAttribute('disabled') &&
        element.getAttribute('tabindex') !== '-1'
      );
    });
  };

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
};
