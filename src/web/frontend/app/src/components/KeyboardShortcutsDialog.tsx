import React from 'react';
import { Keyboard } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useKeyboardShortcuts } from '@/contexts/KeyboardShortcutContext';
import { cn } from '@/lib/utils';

/**
 * KeyboardShortcutsDialog component
 * 
 * Displays all available keyboard shortcuts organized by category
 * 
 * Features:
 * - Shows platform-specific shortcuts (Ctrl/Cmd)
 * - Organized by category
 * - Opens with "?" key
 * - Accessible with ARIA attributes
 * 
 * @example
 * ```tsx
 * const [isOpen, setIsOpen] = useState(false);
 * 
 * // Register "?" shortcut to open dialog
 * useKeyboardShortcut({
 *   key: '?',
 *   shiftKey: true,
 *   action: () => setIsOpen(true),
 *   description: 'Show keyboard shortcuts',
 *   category: 'Help',
 * });
 * 
 * <KeyboardShortcutsDialog open={isOpen} onOpenChange={setIsOpen} />
 * ```
 */

export interface KeyboardShortcutsDialogProps {
  /** Whether the dialog is open */
  open: boolean;
  /** Callback when open state changes */
  onOpenChange: (open: boolean) => void;
}

export const KeyboardShortcutsDialog: React.FC<KeyboardShortcutsDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const { shortcuts, getShortcutString } = useKeyboardShortcuts();

  // Group shortcuts by category
  const shortcutsByCategory = shortcuts.reduce((acc, shortcut) => {
    const category = shortcut.category || 'Other';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(shortcut);
    return acc;
  }, {} as Record<string, typeof shortcuts>);

  // Sort categories
  const categories = Object.keys(shortcutsByCategory).sort();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-full p-2 bg-primary/10">
              <Keyboard className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>
            <DialogTitle>Keyboard Shortcuts</DialogTitle>
          </div>
          <DialogDescription>
            Use these keyboard shortcuts to navigate and perform actions quickly
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {categories.map((category, index) => (
            <div key={category}>
              {/* Category heading */}
              <h3 className="text-sm font-semibold text-foreground mb-3">
                {category}
              </h3>

              {/* Shortcuts in category */}
              <div className="space-y-2">
                {shortcutsByCategory[category].map((shortcut, shortcutIndex) => (
                  <div
                    key={shortcutIndex}
                    className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <span className="text-sm text-muted-foreground">
                      {shortcut.description}
                    </span>
                    <ShortcutBadge shortcut={getShortcutString(shortcut)} />
                  </div>
                ))}
              </div>

              {/* Separator between categories */}
              {index < categories.length - 1 && (
                <Separator className="mt-4" />
              )}
            </div>
          ))}

          {/* Empty state */}
          {categories.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No keyboard shortcuts registered
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

/**
 * ShortcutBadge component
 * 
 * Displays a keyboard shortcut in a badge format
 */
interface ShortcutBadgeProps {
  shortcut: string;
  className?: string;
}

export const ShortcutBadge: React.FC<ShortcutBadgeProps> = ({ shortcut, className }) => {
  // Split shortcut into individual keys
  const keys = shortcut.includes('+') ? shortcut.split('+') : [shortcut];

  return (
    <div className={cn('flex items-center gap-1', className)}>
      {keys.map((key, index) => (
        <React.Fragment key={index}>
          <Badge
            variant="secondary"
            className="font-mono text-xs px-2 py-0.5 bg-muted"
          >
            {key}
          </Badge>
          {index < keys.length - 1 && (
            <span className="text-muted-foreground text-xs">+</span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};
