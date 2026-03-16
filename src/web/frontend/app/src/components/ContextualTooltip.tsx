import React, { useState, useEffect } from 'react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

/**
 * ContextualTooltip component
 * 
 * Tooltip with persistence tracking
 * 
 * Features:
 * - 500ms delay before showing
 * - Tracks seen tooltips in localStorage
 * - Won't show tooltips that have been seen
 * - Can be reset via localStorage
 * 
 * @example
 * ```tsx
 * <ContextualTooltip
 *   id="upload-policy"
 *   content="Upload your privacy policy for instant compliance analysis"
 * >
 *   <Button>Upload Policy</Button>
 * </ContextualTooltip>
 * ```
 */

export interface ContextualTooltipProps {
  /** Unique ID for this tooltip (used for persistence) */
  id: string;
  /** Tooltip content */
  content: React.ReactNode;
  /** Children to wrap */
  children: React.ReactNode;
  /** Side to display tooltip */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Alignment of tooltip */
  align?: 'start' | 'center' | 'end';
  /** Delay before showing (ms) */
  delayDuration?: number;
  /** Force show even if seen before */
  forceShow?: boolean;
}

export const ContextualTooltip: React.FC<ContextualTooltipProps> = ({
  id,
  content,
  children,
  side = 'top',
  align = 'center',
  delayDuration = 500,
  forceShow = false,
}) => {
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    if (forceShow) {
      setShouldShow(true);
      return;
    }

    // Check if tooltip has been seen
    const seenTooltips = JSON.parse(
      localStorage.getItem('seenTooltips') || '[]'
    ) as string[];
    
    if (!seenTooltips.includes(id)) {
      setShouldShow(true);
    }
  }, [id, forceShow]);

  const handleOpenChange = (open: boolean) => {
    if (open && shouldShow && !forceShow) {
      // Mark tooltip as seen
      const seenTooltips = JSON.parse(
        localStorage.getItem('seenTooltips') || '[]'
      ) as string[];
      
      if (!seenTooltips.includes(id)) {
        seenTooltips.push(id);
        localStorage.setItem('seenTooltips', JSON.stringify(seenTooltips));
      }
    }
  };

  if (!shouldShow) {
    return <>{children}</>;
  }

  return (
    <TooltipProvider delayDuration={delayDuration}>
      <Tooltip onOpenChange={handleOpenChange}>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent side={side} align={align}>
          {content}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

/**
 * Reset all seen tooltips
 * Useful for testing or user preference to see tooltips again
 */
export const resetSeenTooltips = () => {
  localStorage.removeItem('seenTooltips');
};
