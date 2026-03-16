import React from 'react';
import { HelpCircle } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * HelpPopover component
 * 
 * Help icon with explanation popover
 * 
 * Features:
 * - Help icon next to complex features
 * - Explanation popover on click
 * - Accessible with ARIA attributes
 * - Customizable content
 * 
 * @example
 * ```tsx
 * <HelpPopover
 *   title="GDPR Compliance"
 *   content="GDPR requires explicit consent for data processing..."
 * />
 * ```
 */

export interface HelpPopoverProps {
  /** Title of the help content */
  title?: string;
  /** Help content to display */
  content: React.ReactNode;
  /** Additional className for trigger button */
  className?: string;
  /** Side to display popover */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Alignment of popover */
  align?: 'start' | 'center' | 'end';
}

export const HelpPopover: React.FC<HelpPopoverProps> = ({
  title,
  content,
  className,
  side = 'top',
  align = 'center',
}) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn('h-5 w-5 rounded-full', className)}
          aria-label="Show help"
        >
          <HelpCircle className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        className="w-80"
        role="dialog"
        aria-label="Help information"
      >
        {title && (
          <div className="font-semibold text-sm mb-2">{title}</div>
        )}
        <div className="text-sm text-muted-foreground leading-relaxed">
          {content}
        </div>
      </PopoverContent>
    </Popover>
  );
};
