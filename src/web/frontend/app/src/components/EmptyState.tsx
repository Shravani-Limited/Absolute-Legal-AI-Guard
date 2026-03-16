import React from 'react';
import { LucideIcon, FileText, Users, CreditCard, Search, Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * EmptyState component
 * 
 * Displays helpful messages when sections have no data
 * 
 * Features:
 * - Icon, title, and description
 * - Optional action button
 * - Multiple variants for different sections
 * - Friendly, encouraging copy
 * - Glassmorphism design
 * 
 * @example
 * ```tsx
 * <EmptyState
 *   variant="reports"
 *   onAction={() => navigate('/generate-report')}
 * />
 * ```
 */

export interface EmptyStateProps {
  /** Predefined variant or custom configuration */
  variant?: 'reports' | 'team' | 'billing' | 'search' | 'generic';
  /** Custom icon (overrides variant icon) */
  icon?: LucideIcon;
  /** Custom title (overrides variant title) */
  title?: string;
  /** Custom description (overrides variant description) */
  description?: string;
  /** Action button configuration */
  action?: {
    label: string;
    onClick: () => void;
  };
  /** Additional className for the container */
  className?: string;
}

interface EmptyStateConfig {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
}

const EMPTY_STATE_VARIANTS: Record<string, EmptyStateConfig> = {
  reports: {
    icon: FileText,
    title: 'No reports yet',
    description: 'Generate your first compliance report to get started with tracking your GDPR compliance status.',
    actionLabel: 'Generate Report',
  },
  team: {
    icon: Users,
    title: 'No team members',
    description: 'Invite your team members to collaborate on compliance management and policy reviews.',
    actionLabel: 'Invite Team Member',
  },
  billing: {
    icon: CreditCard,
    title: 'No invoices yet',
    description: 'Your billing history will appear here once you have an active subscription.',
    actionLabel: 'View Plans',
  },
  search: {
    icon: Search,
    title: 'No results found',
    description: 'Try adjusting your search terms or filters to find what you\'re looking for.',
  },
  generic: {
    icon: Inbox,
    title: 'No data available',
    description: 'There\'s nothing here yet. Start by adding some content.',
  },
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  variant = 'generic',
  icon: CustomIcon,
  title: customTitle,
  description: customDescription,
  action,
  className,
}) => {
  const config = EMPTY_STATE_VARIANTS[variant];
  const Icon = CustomIcon || config.icon;
  const title = customTitle || config.title;
  const description = customDescription || config.description;
  const actionLabel = action?.label || config.actionLabel;

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-12 px-4 text-center',
        'glass rounded-lg',
        className
      )}
      role="status"
      aria-live="polite"
    >
      {/* Icon */}
      <div className="mb-4 rounded-full bg-muted/50 p-4">
        <Icon className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
      </div>

      {/* Title */}
      <h3 className="mb-2 text-lg font-semibold text-foreground">
        {title}
      </h3>

      {/* Description */}
      <p className="mb-6 max-w-md text-sm text-muted-foreground">
        {description}
      </p>

      {/* Action Button */}
      {action && actionLabel && (
        <Button
          onClick={action.onClick}
          variant="default"
          size="default"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

/**
 * Predefined empty state components for common use cases
 */

export const EmptyReports: React.FC<{ onGenerateReport: () => void }> = ({ onGenerateReport }) => (
  <EmptyState
    variant="reports"
    action={{ label: 'Generate Report', onClick: onGenerateReport }}
  />
);

export const EmptyTeam: React.FC<{ onInviteTeam: () => void }> = ({ onInviteTeam }) => (
  <EmptyState
    variant="team"
    action={{ label: 'Invite Team Member', onClick: onInviteTeam }}
  />
);

export const EmptyBilling: React.FC<{ onViewPlans: () => void }> = ({ onViewPlans }) => (
  <EmptyState
    variant="billing"
    action={{ label: 'View Plans', onClick: onViewPlans }}
  />
);

export const EmptySearch: React.FC = () => (
  <EmptyState variant="search" />
);
