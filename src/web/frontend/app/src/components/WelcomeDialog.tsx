import React, { useEffect, useState } from 'react';
import { Sparkles, ArrowRight, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

/**
 * WelcomeDialog component
 * 
 * Welcome message for first-time users
 * 
 * Features:
 * - Detects first login from localStorage
 * - Quick start tips
 * - "Don't show again" option
 * - Accessible with ARIA attributes
 * 
 * @example
 * ```tsx
 * <WelcomeDialog />
 * ```
 */

export interface WelcomeDialogProps {
  /** Custom tips to display */
  tips?: string[];
  /** Callback when dialog is dismissed */
  onDismiss?: () => void;
}

const DEFAULT_TIPS = [
  'Press Ctrl+K (Cmd+K on Mac) to open the command palette for quick navigation',
  'Press ? to view all available keyboard shortcuts',
  'Upload your policies for instant compliance analysis',
  'Generate GDPR-compliant policies with our AI-powered drafting tool',
  'Set up your team and invite members to collaborate',
];

export const WelcomeDialog: React.FC<WelcomeDialogProps> = ({
  tips = DEFAULT_TIPS,
  onDismiss,
}) => {
  const [open, setOpen] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  useEffect(() => {
    // Check if user has seen welcome message
    const hasSeenWelcome = localStorage.getItem('hasSeenWelcome');
    if (!hasSeenWelcome) {
      setOpen(true);
    }
  }, []);

  const handleClose = () => {
    if (dontShowAgain) {
      localStorage.setItem('hasSeenWelcome', 'true');
    }
    setOpen(false);
    onDismiss?.();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="rounded-full p-2 bg-primary/10">
              <Sparkles className="h-6 w-6 text-primary" aria-hidden="true" />
            </div>
            <DialogTitle className="text-2xl">Welcome to Aegis Legal!</DialogTitle>
          </div>
          <DialogDescription className="text-base">
            Here are some quick tips to get you started:
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-4">
          {tips.map((tip, index) => (
            <div key={index} className="flex items-start gap-3">
              <div className="mt-1 flex-shrink-0">
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-xs font-semibold text-primary">
                    {index + 1}
                  </span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {tip}
              </p>
            </div>
          ))}
        </div>

        <div className="flex items-center space-x-2 py-2">
          <Checkbox
            id="dontShowAgain"
            checked={dontShowAgain}
            onCheckedChange={(checked) => setDontShowAgain(checked as boolean)}
          />
          <Label
            htmlFor="dontShowAgain"
            className="text-sm text-muted-foreground cursor-pointer"
          >
            Don't show this again
          </Label>
        </div>

        <DialogFooter>
          <Button onClick={handleClose} className="w-full sm:w-auto">
            Get Started
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
