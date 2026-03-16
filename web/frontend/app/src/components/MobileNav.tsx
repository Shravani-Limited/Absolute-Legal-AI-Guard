import React from 'react';
import { Menu, X } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * MobileNav component
 * 
 * Mobile navigation with hamburger menu
 * 
 * Features:
 * - Hamburger menu for mobile (< 768px)
 * - Sheet component for nav drawer
 * - Touch-friendly targets (44x44px minimum)
 * - Accessible with ARIA attributes
 * 
 * @example
 * ```tsx
 * <MobileNav>
 *   <nav>
 *     <a href="/dashboard">Dashboard</a>
 *     <a href="/reports">Reports</a>
 *   </nav>
 * </MobileNav>
 * ```
 */

export interface MobileNavProps {
  /** Navigation content */
  children: React.ReactNode;
  /** Additional className for the trigger button */
  className?: string;
  /** Logo or brand element */
  logo?: React.ReactNode;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  children,
  className,
  logo,
}) => {
  const [open, setOpen] = React.useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn('md:hidden', className)}
          aria-label="Open navigation menu"
        >
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] sm:w-[400px]">
        <SheetHeader>
          {logo && <SheetTitle className="flex items-center gap-2">{logo}</SheetTitle>}
        </SheetHeader>
        <div className="mt-6 flex flex-col space-y-2">
          {children}
        </div>
      </SheetContent>
    </Sheet>
  );
};

/**
 * MobileNavItem component
 * 
 * Individual navigation item for mobile menu
 */
export interface MobileNavItemProps {
  /** Item label */
  label: string;
  /** Click handler */
  onClick: () => void;
  /** Icon component */
  icon?: React.ReactNode;
  /** Whether item is active */
  active?: boolean;
  /** Additional className */
  className?: string;
}

export const MobileNavItem: React.FC<MobileNavItemProps> = ({
  label,
  onClick,
  icon,
  active,
  className,
}) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors',
        'min-h-[44px] min-w-[44px]', // Touch target size
        active
          ? 'bg-primary text-primary-foreground'
          : 'hover:bg-muted text-foreground',
        className
      )}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span className="text-base font-medium">{label}</span>
    </button>
  );
};
