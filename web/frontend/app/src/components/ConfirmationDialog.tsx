import React, { useState } from 'react';
import { AlertTriangle, Info, AlertCircle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoadingButton } from '@/components/LoadingButton';
import { cn } from '@/lib/utils';

/**
 * ConfirmationDialog component
 * 
 * Prevents accidental destructive actions with confirmation prompts
 * 
 * Features:
 * - Three variants: destructive, warning, info
 * - Optional typing requirement for critical actions
 * - Loading state during async confirmation
 * - Doesn't close on outside click
 * - Accessible with ARIA attributes
 * 
 * @example
 * ```tsx
 * <ConfirmationDialog
 *   open={isOpen}
 *   onOpenChange={setIsOpen}
 *   title="Delete Account"
 *   description="This action cannot be undone. All your data will be permanently deleted."
 *   variant="destructive"
 *   requiresTyping
 *   confirmationText="DELETE"
 *   onConfirm={handleDelete}
 * />
 * ```
 */

export interface ConfirmationDialogProps {
  /** Whether the dialog is open */
  open: boolean;
  /** Callback when open state changes */
  onOpenChange: (open: boolean) => void;
  /** Dialog title */
  title: string;
  /** Dialog description/message */
  description: string;
  /** Confirm button text */
  confirmText?: string;
  /** Cancel button text */
  cancelText?: string;
  /** Dialog variant */
  variant?: 'destructive' | 'warning' | 'info';
  /** Whether typing confirmation is required */
  requiresTyping?: boolean;
  /** Text that must be typed to confirm (when requiresTyping is true) */
  confirmationText?: string;
  /** Callback when confirmed */
  onConfirm: () => void | Promise<void>;
  /** Callback when cancelled */
  onCancel?: () => void;
}

const VARIANT_CONFIG = {
  destructive: {
    icon: AlertCircle,
    iconColor: 'text-red-500',
    buttonClass: 'bg-red-500 hover:bg-red-600 text-white',
  },
  warning: {
    icon: AlertTriangle,
    iconColor: 'text-yellow-500',
    buttonClass: 'bg-yellow-500 hover:bg-yellow-600 text-white',
  },
  info: {
    icon: Info,
    iconColor: 'text-blue-500',
    buttonClass: 'bg-blue-500 hover:bg-blue-600 text-white',
  },
};

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  open,
  onOpenChange,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'destructive',
  requiresTyping = false,
  confirmationText = 'DELETE',
  onConfirm,
  onCancel,
}) => {
  const [typedText, setTypedText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const config = VARIANT_CONFIG[variant];
  const Icon = config.icon;

  // Check if confirm button should be disabled
  const isConfirmDisabled = requiresTyping && typedText !== confirmationText;

  const handleConfirm = async () => {
    if (isConfirmDisabled) return;

    setIsLoading(true);
    try {
      await onConfirm();
      // Reset state and close dialog
      setTypedText('');
      onOpenChange(false);
    } catch (error) {
      console.error('Confirmation action failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setTypedText('');
    onOpenChange(false);
    onCancel?.();
  };

  const handleOpenChange = (newOpen: boolean) => {
    // Don't allow closing by clicking outside or pressing escape during loading
    if (!newOpen && isLoading) return;
    
    // Don't allow closing by clicking outside (only via cancel button)
    if (!newOpen) {
      handleCancel();
    } else {
      onOpenChange(newOpen);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent
        className="sm:max-w-md"
        onEscapeKeyDown={(e) => {
          // Prevent closing on escape during loading
          if (isLoading) {
            e.preventDefault();
          }
        }}
        onPointerDownOutside={(e) => {
          // Prevent closing on outside click
          e.preventDefault();
        }}
      >
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className={cn('rounded-full p-2 bg-muted/50', config.iconColor)}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <AlertDialogTitle>{title}</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-left">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {/* Typing confirmation */}
        {requiresTyping && (
          <div className="space-y-2 py-4">
            <Label htmlFor="confirmation-input">
              Type <span className="font-mono font-bold">{confirmationText}</span> to confirm
            </Label>
            <Input
              id="confirmation-input"
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              placeholder={confirmationText}
              disabled={isLoading}
              autoComplete="off"
              className="font-mono"
              aria-describedby="confirmation-help"
            />
            <p id="confirmation-help" className="text-xs text-muted-foreground">
              This action cannot be undone.
            </p>
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            onClick={handleCancel}
            disabled={isLoading}
          >
            {cancelText}
          </AlertDialogCancel>
          <LoadingButton
            onClick={handleConfirm}
            disabled={isConfirmDisabled}
            loading={isLoading}
            className={config.buttonClass}
          >
            {confirmText}
          </LoadingButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

/**
 * Hook for managing confirmation dialog state
 */
export function useConfirmationDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState<Omit<ConfirmationDialogProps, 'open' | 'onOpenChange'> | null>(null);

  const confirm = (dialogConfig: Omit<ConfirmationDialogProps, 'open' | 'onOpenChange'>) => {
    return new Promise<boolean>((resolve) => {
      setConfig({
        ...dialogConfig,
        onConfirm: async () => {
          await dialogConfig.onConfirm();
          resolve(true);
        },
        onCancel: () => {
          dialogConfig.onCancel?.();
          resolve(false);
        },
      });
      setIsOpen(true);
    });
  };

  const dialog = config ? (
    <ConfirmationDialog
      {...config}
      open={isOpen}
      onOpenChange={setIsOpen}
    />
  ) : null;

  return { confirm, dialog };
}
