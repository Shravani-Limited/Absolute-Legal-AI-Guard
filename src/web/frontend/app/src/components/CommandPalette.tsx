import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  Users,
  CreditCard,
  Settings,
  Search,
  PenTool,
  Upload,
  UserPlus,
  Receipt,
  User,
  Lock,
  Bell,
  LucideIcon,
} from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { ShortcutBadge } from './KeyboardShortcutsDialog';
import { cn } from '@/lib/utils';

/**
 * CommandPalette component
 * 
 * Quick navigation and action execution with fuzzy search
 * 
 * Features:
 * - Fuzzy search across all commands
 * - Keyboard navigation (arrow keys, enter)
 * - Categories: Navigation, Actions, Settings
 * - Recent commands history
 * - Keyboard shortcut display
 * - Opens with Ctrl+K / Cmd+K
 * 
 * @example
 * ```tsx
 * const [isOpen, setIsOpen] = useState(false);
 * 
 * // Register Ctrl+K shortcut
 * useKeyboardShortcut({
 *   key: 'k',
 *   ctrlKey: true,
 *   action: () => setIsOpen(true),
 *   description: 'Open command palette',
 *   category: 'Navigation',
 * });
 * 
 * <CommandPalette
 *   open={isOpen}
 *   onOpenChange={setIsOpen}
 *   onNavigate={(view) => setCurrentView(view)}
 * />
 * ```
 */

export interface Command {
  id: string;
  label: string;
  description?: string;
  category: 'Navigation' | 'Actions' | 'Settings';
  shortcut?: string;
  action: () => void;
  icon?: LucideIcon;
  keywords?: string[];
}

export interface CommandPaletteProps {
  /** Whether the command palette is open */
  open: boolean;
  /** Callback when open state changes */
  onOpenChange: (open: boolean) => void;
  /** Callback for navigation commands */
  onNavigate?: (view: string) => void;
  /** Callback for action commands */
  onAction?: (action: string) => void;
  /** Additional commands to include */
  customCommands?: Command[];
}

const RECENT_COMMANDS_KEY = 'commandPalette:recentCommands';
const MAX_RECENT_COMMANDS = 5;

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onOpenChange,
  onNavigate,
  onAction,
  customCommands = [],
}) => {
  const [search, setSearch] = useState('');
  const [recentCommands, setRecentCommands] = useState<string[]>([]);

  // Load recent commands from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(RECENT_COMMANDS_KEY);
    if (stored) {
      try {
        setRecentCommands(JSON.parse(stored));
      } catch (error) {
        console.error('Failed to load recent commands:', error);
      }
    }
  }, []);

  // Save recent command
  const addRecentCommand = (commandId: string) => {
    setRecentCommands((prev) => {
      const filtered = prev.filter((id) => id !== commandId);
      const updated = [commandId, ...filtered].slice(0, MAX_RECENT_COMMANDS);
      localStorage.setItem(RECENT_COMMANDS_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  // Define default commands
  const defaultCommands: Command[] = useMemo(() => [
    // Navigation
    {
      id: 'nav-dashboard',
      label: 'Go to Dashboard',
      category: 'Navigation',
      icon: LayoutDashboard,
      shortcut: 'g d',
      action: () => onNavigate?.('dashboard'),
      keywords: ['home', 'overview'],
    },
    {
      id: 'nav-chat',
      label: 'Go to Chat',
      category: 'Navigation',
      icon: MessageSquare,
      shortcut: 'g c',
      action: () => onNavigate?.('chat'),
      keywords: ['ai', 'assistant', 'conversation'],
    },
    {
      id: 'nav-policy-analysis',
      label: 'Go to Policy Analysis',
      category: 'Navigation',
      icon: Search,
      action: () => onNavigate?.('policy-analysis'),
      keywords: ['analyze', 'review', 'audit'],
    },
    {
      id: 'nav-policy-generator',
      label: 'Go to Policy Generator',
      category: 'Navigation',
      icon: PenTool,
      action: () => onNavigate?.('policy-generator'),
      keywords: ['create', 'draft', 'write'],
    },
    {
      id: 'nav-reports',
      label: 'Go to Reports',
      category: 'Navigation',
      icon: FileText,
      shortcut: 'g r',
      action: () => onNavigate?.('reports'),
      keywords: ['analytics', 'compliance'],
    },
    {
      id: 'nav-team',
      label: 'Go to Team',
      category: 'Navigation',
      icon: Users,
      shortcut: 'g t',
      action: () => onNavigate?.('team'),
      keywords: ['members', 'users', 'collaborate'],
    },
    {
      id: 'nav-billing',
      label: 'Go to Billing',
      category: 'Navigation',
      icon: CreditCard,
      shortcut: 'g b',
      action: () => onNavigate?.('billing'),
      keywords: ['subscription', 'payment', 'invoice'],
    },
    {
      id: 'nav-settings',
      label: 'Go to Settings',
      category: 'Navigation',
      icon: Settings,
      shortcut: 'g s',
      action: () => onNavigate?.('settings'),
      keywords: ['preferences', 'configuration'],
    },

    // Actions
    {
      id: 'action-generate-report',
      label: 'Generate Report',
      category: 'Actions',
      icon: FileText,
      action: () => onAction?.('generate-report'),
      keywords: ['create', 'compliance'],
    },
    {
      id: 'action-upload-policy',
      label: 'Upload Policy',
      category: 'Actions',
      icon: Upload,
      action: () => onAction?.('upload-policy'),
      keywords: ['document', 'file'],
    },
    {
      id: 'action-invite-team',
      label: 'Invite Team Member',
      category: 'Actions',
      icon: UserPlus,
      action: () => onAction?.('invite-team'),
      keywords: ['add', 'user'],
    },
    {
      id: 'action-view-invoices',
      label: 'View Invoices',
      category: 'Actions',
      icon: Receipt,
      action: () => onAction?.('view-invoices'),
      keywords: ['billing', 'payment'],
    },

    // Settings
    {
      id: 'settings-profile',
      label: 'Edit Profile',
      category: 'Settings',
      icon: User,
      action: () => onAction?.('edit-profile'),
      keywords: ['account', 'personal'],
    },
    {
      id: 'settings-password',
      label: 'Change Password',
      category: 'Settings',
      icon: Lock,
      action: () => onAction?.('change-password'),
      keywords: ['security', 'authentication'],
    },
    {
      id: 'settings-notifications',
      label: 'Notification Preferences',
      category: 'Settings',
      icon: Bell,
      action: () => onAction?.('notification-preferences'),
      keywords: ['alerts', 'email'],
    },
  ], [onNavigate, onAction]);

  // Combine default and custom commands
  const allCommands = useMemo(() => [...defaultCommands, ...customCommands], [defaultCommands, customCommands]);

  // Filter commands based on search
  const filteredCommands = useMemo(() => {
    if (!search) return allCommands;

    const searchLower = search.toLowerCase();
    return allCommands.filter((command) => {
      const labelMatch = command.label.toLowerCase().includes(searchLower);
      const descriptionMatch = command.description?.toLowerCase().includes(searchLower);
      const keywordsMatch = command.keywords?.some((keyword) =>
        keyword.toLowerCase().includes(searchLower)
      );
      return labelMatch || descriptionMatch || keywordsMatch;
    });
  }, [allCommands, search]);

  // Group commands by category
  const commandsByCategory = useMemo(() => {
    return filteredCommands.reduce((acc, command) => {
      if (!acc[command.category]) {
        acc[command.category] = [];
      }
      acc[command.category].push(command);
      return acc;
    }, {} as Record<string, Command[]>);
  }, [filteredCommands]);

  // Get recent commands
  const recentCommandsList = useMemo(() => {
    return recentCommands
      .map((id) => allCommands.find((cmd) => cmd.id === id))
      .filter(Boolean) as Command[];
  }, [recentCommands, allCommands]);

  // Handle command selection
  const handleSelect = (command: Command) => {
    command.action();
    addRecentCommand(command.id);
    onOpenChange(false);
    setSearch('');
  };

  // Reset search when dialog closes
  useEffect(() => {
    if (!open) {
      setSearch('');
    }
  }, [open]);

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder="Type a command or search..."
        value={search}
        onValueChange={setSearch}
      />
      <CommandList>
        <CommandEmpty>No commands found.</CommandEmpty>

        {/* Recent commands */}
        {!search && recentCommandsList.length > 0 && (
          <CommandGroup heading="Recent">
            {recentCommandsList.map((command) => (
              <CommandItem
                key={command.id}
                onSelect={() => handleSelect(command)}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  {command.icon && <command.icon className="h-4 w-4" aria-hidden="true" />}
                  <span>{command.label}</span>
                </div>
                {command.shortcut && <ShortcutBadge shortcut={command.shortcut} />}
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {/* Commands by category */}
        {Object.entries(commandsByCategory).map(([category, commands]) => (
          <CommandGroup key={category} heading={category}>
            {commands.map((command) => (
              <CommandItem
                key={command.id}
                onSelect={() => handleSelect(command)}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  {command.icon && <command.icon className="h-4 w-4" aria-hidden="true" />}
                  <div className="flex flex-col">
                    <span>{command.label}</span>
                    {command.description && (
                      <span className="text-xs text-muted-foreground">
                        {command.description}
                      </span>
                    )}
                  </div>
                </div>
                {command.shortcut && <ShortcutBadge shortcut={command.shortcut} />}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
};
