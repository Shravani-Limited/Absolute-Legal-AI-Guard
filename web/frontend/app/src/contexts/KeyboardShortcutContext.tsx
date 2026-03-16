import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';

/**
 * Keyboard Shortcut System
 * 
 * Provides global keyboard shortcut management with:
 * - Platform-specific key handling (Ctrl vs Cmd)
 * - Prevention of shortcuts in input fields
 * - Dynamic registration/unregistration
 * - Conflict detection
 * 
 * @example
 * ```tsx
 * // In App.tsx
 * <KeyboardShortcutProvider>
 *   <App />
 * </KeyboardShortcutProvider>
 * 
 * // In a component
 * const { registerShortcut, unregisterShortcut } = useKeyboardShortcuts();
 * 
 * useEffect(() => {
 *   registerShortcut({
 *     key: 'k',
 *     ctrlKey: true,
 *     action: () => openCommandPalette(),
 *     description: 'Open command palette',
 *     category: 'Navigation',
 *   });
 * }, []);
 * ```
 */

export interface KeyboardShortcut {
  /** Key to press (e.g., 'k', 'Enter', 'Escape') */
  key: string;
  /** Whether Ctrl (Windows/Linux) or Cmd (Mac) is required */
  ctrlKey?: boolean;
  /** Whether Shift is required */
  shiftKey?: boolean;
  /** Whether Alt is required */
  altKey?: boolean;
  /** Whether Meta (Cmd on Mac, Win on Windows) is required */
  metaKey?: boolean;
  /** Action to execute */
  action: () => void;
  /** Description for help dialog */
  description: string;
  /** Category for organization */
  category: string;
  /** Whether shortcut is enabled */
  enabled?: boolean;
}

interface KeyboardShortcutContextValue {
  /** All registered shortcuts */
  shortcuts: KeyboardShortcut[];
  /** Register a new shortcut */
  registerShortcut: (shortcut: KeyboardShortcut) => string;
  /** Unregister a shortcut by ID */
  unregisterShortcut: (id: string) => void;
  /** Check if platform is Mac */
  isMac: boolean;
  /** Get formatted shortcut string */
  getShortcutString: (shortcut: KeyboardShortcut) => string;
}

const KeyboardShortcutContext = createContext<KeyboardShortcutContextValue | undefined>(undefined);

/**
 * Check if element is an input field where shortcuts should be disabled
 */
const isInputElement = (element: Element): boolean => {
  const tagName = element.tagName.toLowerCase();
  const isContentEditable = element.getAttribute('contenteditable') === 'true';
  
  return (
    tagName === 'input' ||
    tagName === 'textarea' ||
    tagName === 'select' ||
    isContentEditable
  );
};

/**
 * Check if platform is Mac
 */
const isMacPlatform = (): boolean => {
  return typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
};

/**
 * Generate unique ID for shortcut
 */
const generateShortcutId = (shortcut: KeyboardShortcut): string => {
  const parts = [
    shortcut.ctrlKey && 'ctrl',
    shortcut.shiftKey && 'shift',
    shortcut.altKey && 'alt',
    shortcut.metaKey && 'meta',
    shortcut.key.toLowerCase(),
  ].filter(Boolean);
  
  return parts.join('+');
};

/**
 * Check if keyboard event matches shortcut
 */
const matchesShortcut = (event: KeyboardEvent, shortcut: KeyboardShortcut, isMac: boolean): boolean => {
  const key = event.key.toLowerCase();
  const shortcutKey = shortcut.key.toLowerCase();
  
  // Check key match
  if (key !== shortcutKey) return false;
  
  // On Mac, Ctrl+Key should match Cmd+Key
  const ctrlOrCmd = isMac ? event.metaKey : event.ctrlKey;
  
  // Check modifiers
  if (shortcut.ctrlKey && !ctrlOrCmd) return false;
  if (!shortcut.ctrlKey && ctrlOrCmd) return false;
  
  if (shortcut.shiftKey && !event.shiftKey) return false;
  if (!shortcut.shiftKey && event.shiftKey) return false;
  
  if (shortcut.altKey && !event.altKey) return false;
  if (!shortcut.altKey && event.altKey) return false;
  
  if (shortcut.metaKey && !event.metaKey) return false;
  
  return true;
};

export const KeyboardShortcutProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [shortcuts, setShortcuts] = useState<Map<string, KeyboardShortcut>>(new Map());
  const isMac = useRef(isMacPlatform()).current;

  /**
   * Register a new keyboard shortcut
   */
  const registerShortcut = useCallback((shortcut: KeyboardShortcut): string => {
    const id = generateShortcutId(shortcut);
    
    setShortcuts((prev) => {
      const newShortcuts = new Map(prev);
      
      // Warn if shortcut already exists
      if (newShortcuts.has(id)) {
        console.warn(`Keyboard shortcut ${id} is already registered. Overwriting.`);
      }
      
      newShortcuts.set(id, { ...shortcut, enabled: shortcut.enabled ?? true });
      return newShortcuts;
    });
    
    return id;
  }, []);

  /**
   * Unregister a keyboard shortcut
   */
  const unregisterShortcut = useCallback((id: string) => {
    setShortcuts((prev) => {
      const newShortcuts = new Map(prev);
      newShortcuts.delete(id);
      return newShortcuts;
    });
  }, []);

  /**
   * Get formatted shortcut string for display
   */
  const getShortcutString = useCallback((shortcut: KeyboardShortcut): string => {
    const parts: string[] = [];
    
    if (shortcut.ctrlKey) {
      parts.push(isMac ? '⌘' : 'Ctrl');
    }
    if (shortcut.shiftKey) {
      parts.push(isMac ? '⇧' : 'Shift');
    }
    if (shortcut.altKey) {
      parts.push(isMac ? '⌥' : 'Alt');
    }
    if (shortcut.metaKey) {
      parts.push(isMac ? '⌘' : 'Win');
    }
    
    // Format key
    const key = shortcut.key.length === 1 
      ? shortcut.key.toUpperCase() 
      : shortcut.key.charAt(0).toUpperCase() + shortcut.key.slice(1);
    parts.push(key);
    
    return parts.join(isMac ? '' : '+');
  }, [isMac]);

  /**
   * Handle keyboard events
   */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Don't trigger shortcuts in input fields
      if (event.target && isInputElement(event.target as Element)) {
        return;
      }

      // Check all registered shortcuts
      for (const [id, shortcut] of shortcuts.entries()) {
        if (!shortcut.enabled) continue;
        
        if (matchesShortcut(event, shortcut, isMac)) {
          event.preventDefault();
          event.stopPropagation();
          shortcut.action();
          break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts, isMac]);

  const value: KeyboardShortcutContextValue = {
    shortcuts: Array.from(shortcuts.values()),
    registerShortcut,
    unregisterShortcut,
    isMac,
    getShortcutString,
  };

  return (
    <KeyboardShortcutContext.Provider value={value}>
      {children}
    </KeyboardShortcutContext.Provider>
  );
};

/**
 * Hook to access keyboard shortcut context
 */
export const useKeyboardShortcuts = (): KeyboardShortcutContextValue => {
  const context = useContext(KeyboardShortcutContext);
  if (!context) {
    throw new Error('useKeyboardShortcuts must be used within KeyboardShortcutProvider');
  }
  return context;
};

/**
 * Hook to register a keyboard shortcut with automatic cleanup
 */
export const useKeyboardShortcut = (shortcut: KeyboardShortcut): void => {
  const { registerShortcut, unregisterShortcut } = useKeyboardShortcuts();
  const idRef = useRef<string | null>(null);

  useEffect(() => {
    idRef.current = registerShortcut(shortcut);
    
    return () => {
      if (idRef.current) {
        unregisterShortcut(idRef.current);
      }
    };
  }, [shortcut.key, shortcut.ctrlKey, shortcut.shiftKey, shortcut.altKey, shortcut.metaKey, shortcut.enabled]);
};
