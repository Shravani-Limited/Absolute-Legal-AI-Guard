# Frontend Enhancements - Integration Guide

## 🚀 Complete Integration Guide

This guide shows you how to integrate all the frontend enhancement components into your application.

---

## Step 1: Wrap Your Application

First, wrap your entire application with the necessary providers:

```typescript
// src/main.tsx or src/App.tsx
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { KeyboardShortcutProvider } from '@/contexts/KeyboardShortcutContext';
import { Toaster } from '@/components/ui/sonner';

function App() {
  return (
    <ErrorBoundary>
      <KeyboardShortcutProvider>
        <YourApp />
        <Toaster />
      </KeyboardShortcutProvider>
    </ErrorBoundary>
  );
}
```

---

## Step 2: Add Command Palette

Add the command palette with Ctrl+K shortcut:

```typescript
import { useState } from 'react';
import { CommandPalette } from '@/components/CommandPalette';
import { useKeyboardShortcut } from '@/contexts/KeyboardShortcutContext';

function YourApp() {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  // Register Ctrl+K shortcut
  useKeyboardShortcut({
    key: 'k',
    ctrlKey: true,
    action: () => setCommandPaletteOpen(true),
    description: 'Open command palette',
    category: 'Navigation',
  });

  // Register ? shortcut for help
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  useKeyboardShortcut({
    key: '?',
    shiftKey: true,
    action: () => setShortcutsOpen(true),
    description: 'Show keyboard shortcuts',
    category: 'Help',
  });

  return (
    <>
      <YourContent />
      
      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        onNavigate={(view) => setCurrentView(view)}
        onAction={(action) => handleAction(action)}
      />
      
      <KeyboardShortcutsDialog
        open={shortcutsOpen}
        onOpenChange={setShortcutsOpen}
      />
    </>
  );
}
```

---

## Step 3: Add Mobile Navigation

Replace your existing navigation with mobile-responsive version:

```typescript
import { MobileNav, MobileNavItem } from '@/components/MobileNav';
import { OfflineIndicator } from '@/components/OfflineIndicator';
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  Users,
  CreditCard,
  Settings,
} from 'lucide-react';

function Navigation() {
  return (
    <nav className="flex items-center justify-between p-4">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <YourLogo />
      </div>

      {/* Desktop Navigation */}
      <div className="hidden md:flex items-center gap-4">
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/reports">Reports</NavLink>
        <NavLink to="/team">Team</NavLink>
        <OfflineIndicator />
      </div>

      {/* Mobile Navigation */}
      <MobileNav logo={<YourLogo />}>
        <MobileNavItem
          label="Dashboard"
          icon={<LayoutDashboard className="h-5 w-5" />}
          onClick={() => navigate('/dashboard')}
          active={currentView === 'dashboard'}
        />
        <MobileNavItem
          label="Chat"
          icon={<MessageSquare className="h-5 w-5" />}
          onClick={() => navigate('/chat')}
          active={currentView === 'chat'}
        />
        <MobileNavItem
          label="Reports"
          icon={<FileText className="h-5 w-5" />}
          onClick={() => navigate('/reports')}
          active={currentView === 'reports'}
        />
        <MobileNavItem
          label="Team"
          icon={<Users className="h-5 w-5" />}
          onClick={() => navigate('/team')}
          active={currentView === 'team'}
        />
        <MobileNavItem
          label="Billing"
          icon={<CreditCard className="h-5 w-5" />}
          onClick={() => navigate('/billing')}
          active={currentView === 'billing'}
        />
        <MobileNavItem
          label="Settings"
          icon={<Settings className="h-5 w-5" />}
          onClick={() => navigate('/settings')}
          active={currentView === 'settings'}
        />
      </MobileNav>
    </nav>
  );
}
```

---

## Step 4: Replace Buttons with LoadingButton

Replace all async buttons:

```typescript
import { LoadingButton } from '@/components/LoadingButton';

// Before
<Button onClick={handleSave} disabled={isSaving}>
  {isSaving ? 'Saving...' : 'Save Changes'}
</Button>

// After
<LoadingButton loading={isSaving} onClick={handleSave}>
  Save Changes
</LoadingButton>
```

---

## Step 5: Add Loading Skeletons

Show skeletons while data loads:

```typescript
import { LoadingSkeleton } from '@/components/LoadingSkeleton';

function Dashboard() {
  const { data, isLoading } = useQuery('dashboard');

  if (isLoading) {
    return <LoadingSkeleton variant="card" count={6} />;
  }

  return <DashboardContent data={data} />;
}
```

---

## Step 6: Add Empty States

Add empty states to all data sections:

```typescript
import { EmptyState } from '@/components/EmptyState';

function ReportsPage() {
  const { reports } = useReports();

  if (reports.length === 0) {
    return (
      <EmptyState
        variant="reports"
        action={{
          label: 'Generate Report',
          onClick: () => navigate('/generate-report'),
        }}
      />
    );
  }

  return <ReportsList reports={reports} />;
}
```

---

## Step 7: Add Confirmation Dialogs

Add confirmations to destructive actions:

```typescript
import { useConfirmationDialog } from '@/components/ConfirmationDialog';

function TeamMember({ member }) {
  const { confirm, dialog } = useConfirmationDialog();

  const handleDelete = async () => {
    const confirmed = await confirm({
      title: 'Remove Team Member',
      description: `Are you sure you want to remove ${member.name}? They will lose access immediately.`,
      variant: 'destructive',
      confirmText: 'Remove',
      onConfirm: async () => {
        await deleteTeamMember(member.id);
      },
    });
  };

  return (
    <>
      <Button onClick={handleDelete} variant="destructive">
        Remove
      </Button>
      {dialog}
    </>
  );
}
```

---

## Step 8: Use Enhanced Forms

Replace forms with validated versions:

```typescript
import { FormField } from '@/components/FormField';
import { useFormValidation } from '@/hooks/useFormValidation';
import { PasswordStrengthIndicator } from '@/components/PasswordStrengthIndicator';
import { z } from 'zod';

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

function LoginForm() {
  const { values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting } =
    useFormValidation({
      initialValues: { email: '', password: '' },
      schema,
      onSubmit: async (values) => {
        await login(values);
      },
    });

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField
        name="email"
        label="Email"
        type="email"
        value={values.email}
        onChange={handleChange('email')}
        onBlur={handleBlur('email')}
        error={touched.email ? errors.email : undefined}
        isValid={touched.email && !errors.email}
      />

      <FormField
        name="password"
        label="Password"
        type="password"
        value={values.password}
        onChange={handleChange('password')}
        onBlur={handleBlur('password')}
        error={touched.password ? errors.password : undefined}
      />

      {values.password && (
        <PasswordStrengthIndicator password={values.password} />
      )}

      <LoadingButton type="submit" loading={isSubmitting} className="w-full">
        Sign In
      </LoadingButton>
    </form>
  );
}
```

---

## Step 9: Use Responsive Tables

Replace tables with responsive versions:

```typescript
import { ResponsiveTable } from '@/components/ResponsiveTable';

function TeamPage() {
  const { members } = useTeamMembers();

  return (
    <ResponsiveTable
      headers={['Name', 'Email', 'Role', 'Status', 'Actions']}
      data={members}
      renderRow={(member) => (
        <>
          <td className="px-4 py-3">{member.name}</td>
          <td className="px-4 py-3">{member.email}</td>
          <td className="px-4 py-3">{member.role}</td>
          <td className="px-4 py-3">
            <Badge variant={member.status === 'Active' ? 'default' : 'secondary'}>
              {member.status}
            </Badge>
          </td>
          <td className="px-4 py-3">
            <Button size="sm" variant="ghost">Edit</Button>
          </td>
        </>
      )}
      renderCard={(member) => (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">{member.name}</p>
              <p className="text-sm text-muted-foreground">{member.email}</p>
            </div>
            <Badge variant={member.status === 'Active' ? 'default' : 'secondary'}>
              {member.status}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Role:</span>
            <span className="text-sm font-medium">{member.role}</span>
          </div>
          <Button size="sm" variant="outline" className="w-full">
            Edit Member
          </Button>
        </div>
      )}
      getCardTitle={(member) => member.name}
    />
  );
}
```

---

## Step 10: Add Profile Settings

Add profile management to settings:

```typescript
import { ProfileSettings } from '@/components/ProfileSettings';

function SettingsPage() {
  return (
    <div className="container mx-auto py-6">
      <ProfileSettings />
    </div>
  );
}
```

---

## Step 11: Add Welcome Dialog

Show welcome message to new users:

```typescript
import { WelcomeDialog } from '@/components/WelcomeDialog';

function App() {
  return (
    <>
      <YourApp />
      <WelcomeDialog />
    </>
  );
}
```

---

## Step 12: Use Toast Notifications

Replace existing toast system:

```typescript
import { showSuccessToast, showErrorToast, showWarningToast, showInfoToast } from '@/utils/toast';

// Success
showSuccessToast({
  title: 'Success!',
  description: 'Your changes have been saved.',
});

// Error
showErrorToast({
  title: 'Error',
  description: 'Failed to save changes. Please try again.',
});

// Warning
showWarningToast({
  title: 'Warning',
  description: 'Your session will expire in 5 minutes.',
});

// Info
showInfoToast({
  title: 'New Feature',
  description: 'Check out our new command palette (Ctrl+K)!',
});
```

---

## Step 13: Add Chart Tooltips

Enhance charts with custom tooltips:

```typescript
import { ChartTooltip } from '@/components/ChartTooltip';
import { AreaChart, Area, Tooltip } from 'recharts';

function Chart() {
  return (
    <AreaChart data={data}>
      <Area dataKey="value" />
      <Tooltip content={<ChartTooltip />} />
    </AreaChart>
  );
}
```

---

## Step 14: Add Network Status Detection

Monitor network status:

```typescript
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { OfflineIndicator } from '@/components/OfflineIndicator';

function App() {
  const { isOffline } = useNetworkStatus();

  return (
    <>
      <Navigation>
        <OfflineIndicator />
      </Navigation>
      
      {isOffline && (
        <div className="bg-yellow-500/10 border-b border-yellow-500/20 p-2 text-center">
          <p className="text-sm text-yellow-600">
            You are offline. Some features may be unavailable.
          </p>
        </div>
      )}
      
      <YourContent />
    </>
  );
}
```

---

## Step 15: Add Search Debouncing

Debounce search inputs:

```typescript
import { useState } from 'react';
import { useDebounce } from '@/hooks/useDebounce';

function SearchBar() {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useEffect(() => {
    if (debouncedSearchTerm) {
      performSearch(debouncedSearchTerm);
    }
  }, [debouncedSearchTerm]);

  return (
    <Input
      type="search"
      placeholder="Search..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
    />
  );
}
```

---

## Step 16: Add Accessible Charts

Wrap charts with accessibility features:

```typescript
import { AccessibleChart } from '@/components/AccessibleChart';
import { AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { ChartTooltip } from '@/components/ChartTooltip';

function RevenueChart() {
  const data = [
    { month: 'Jan', revenue: 4000 },
    { month: 'Feb', revenue: 3000 },
    { month: 'Mar', revenue: 5000 },
  ];

  return (
    <AccessibleChart
      title="Monthly Revenue"
      description="Revenue trends over the past year"
      data={data}
      dataKey="revenue"
      labelKey="month"
      helpContent="This chart shows your monthly revenue. Higher values indicate better performance."
      emptyAction={{
        label: 'Generate Report',
        onClick: () => navigate('/generate-report'),
      }}
    >
      <AreaChart data={data} width="100%" height="100%">
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip content={<ChartTooltip />} />
        <Area type="monotone" dataKey="revenue" stroke="#8884d8" fill="#8884d8" />
      </AreaChart>
    </AccessibleChart>
  );
}
```

---

## Step 17: Add Help Popovers

Add help icons to complex features:

```typescript
import { HelpPopover } from '@/components/HelpPopover';

function ComplexFeature() {
  return (
    <div className="flex items-center gap-2">
      <label>GDPR Compliance Score</label>
      <HelpPopover
        title="GDPR Compliance"
        content={
          <div className="space-y-2">
            <p>Your GDPR compliance score is calculated based on:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Data processing consent</li>
              <li>Privacy policy completeness</li>
              <li>Data subject rights implementation</li>
              <li>Security measures</li>
            </ul>
          </div>
        }
      />
    </div>
  );
}
```

---

## Step 18: Add Contextual Tooltips

Add smart tooltips for onboarding:

```typescript
import { ContextualTooltip } from '@/components/ContextualTooltip';

function FeatureButtons() {
  return (
    <div className="flex gap-2">
      <ContextualTooltip
        id="upload-policy"
        content="Upload your privacy policy for instant compliance analysis"
      >
        <Button>Upload Policy</Button>
      </ContextualTooltip>
      
      <ContextualTooltip
        id="generate-report"
        content="Generate a comprehensive compliance report"
      >
        <Button>Generate Report</Button>
      </ContextualTooltip>
    </div>
  );
}
```

---

## Step 19: Setup Offline Queue

Setup automatic offline queue processing:

```typescript
import { useEffect } from 'react';
import { setupOfflineQueue } from '@/utils/offlineQueue';

function App() {
  useEffect(() => {
    // Setup offline queue processing
    const cleanup = setupOfflineQueue();
    return cleanup;
  }, []);

  return <YourApp />;
}
```

---

## Step 20: Use Request Retry

Add automatic retry to network requests:

```typescript
import { fetchWithRetry } from '@/utils/networkRetry';

async function fetchData() {
  try {
    const response = await fetchWithRetry('/api/data', {
      method: 'GET',
    }, {
      maxRetries: 3,
      onRetry: (attempt, delay) => {
        console.log(`Retry attempt ${attempt} after ${delay}ms`);
      },
    });
    
    return await response.json();
  } catch (error) {
    showErrorToast({
      title: 'Failed to Load Data',
      description: 'Please try again later.',
    });
  }
}
```

---

## Step 21: Add Stale Data Detection

Monitor data freshness and provide refresh:

```typescript
import { useStaleData } from '@/hooks/useStaleData';
import { StaleDataBanner } from '@/components/StaleDataBanner';

function DataPage() {
  const [data, setData] = useState(null);
  
  const fetchData = async () => {
    const response = await fetch('/api/data');
    const json = await response.json();
    setData(json);
  };
  
  const { isStale, refresh, isRefreshing } = useStaleData({
    maxAge: 5 * 60 * 1000, // 5 minutes
    onRefresh: fetchData,
  });

  return (
    <>
      <StaleDataBanner
        isStale={isStale}
        onRefresh={refresh}
        isRefreshing={isRefreshing}
      />
      <DataDisplay data={data} />
    </>
  );
}
```

---

## Step 22: Disable Features When Offline

Wrap network-dependent features:

```typescript
import { OnlineOnly } from '@/components/OnlineOnly';

function SubmitForm() {
  return (
    <form onSubmit={handleSubmit}>
      <FormFields />
      
      <OnlineOnly message="Submission requires internet connection">
        <Button type="submit">Submit</Button>
      </OnlineOnly>
    </form>
  );
}
```

---

## Complete Example

Here's a complete example integrating everything:

```typescript
// src/App.tsx
import { useState } from 'react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { KeyboardShortcutProvider, useKeyboardShortcut } from '@/contexts/KeyboardShortcutContext';
import { CommandPalette } from '@/components/CommandPalette';
import { KeyboardShortcutsDialog } from '@/components/KeyboardShortcutsDialog';
import { MobileNav, MobileNavItem } from '@/components/MobileNav';
import { OfflineIndicator } from '@/components/OfflineIndicator';
import { WelcomeDialog } from '@/components/WelcomeDialog';
import { ProfileSettings } from '@/components/ProfileSettings';
import { Toaster } from '@/components/ui/sonner';

function AppContent() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  // Register keyboard shortcuts
  useKeyboardShortcut({
    key: 'k',
    ctrlKey: true,
    action: () => setCommandPaletteOpen(true),
    description: 'Open command palette',
    category: 'Navigation',
  });

  useKeyboardShortcut({
    key: '?',
    shiftKey: true,
    action: () => setShortcutsOpen(true),
    description: 'Show keyboard shortcuts',
    category: 'Help',
  });

  return (
    <>
      <nav className="border-b">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <YourLogo />
          </div>
          
          <div className="hidden md:flex items-center gap-4">
            <NavLinks />
            <OfflineIndicator />
          </div>

          <MobileNav logo={<YourLogo />}>
            <MobileNavItems currentView={currentView} setCurrentView={setCurrentView} />
          </MobileNav>
        </div>
      </nav>

      <main>
        {currentView === 'settings' && <ProfileSettings />}
        {/* Other views... */}
      </main>

      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        onNavigate={setCurrentView}
      />

      <KeyboardShortcutsDialog
        open={shortcutsOpen}
        onOpenChange={setShortcutsOpen}
      />

      <WelcomeDialog />
      <Toaster />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <KeyboardShortcutProvider>
        <AppContent />
      </KeyboardShortcutProvider>
    </ErrorBoundary>
  );
}
```

---

## Testing Checklist

After integration, test these features:

### Basic Features
- [ ] Press Ctrl+K to open command palette
- [ ] Press ? to view keyboard shortcuts
- [ ] Press Escape to close modals
- [ ] Resize browser to test mobile navigation
- [ ] Test form validation with invalid inputs
- [ ] Test loading states on async operations
- [ ] Test empty states by clearing data
- [ ] Test confirmation dialogs on delete actions
- [ ] Upload avatar in profile settings
- [ ] Change password in profile settings
- [ ] Toggle notification preferences

### Network & Offline
- [ ] Go offline to test network detection
- [ ] Verify offline indicator appears in navigation
- [ ] Submit form while offline (should queue)
- [ ] Go online and verify queued requests process
- [ ] Test request retry with failed requests
- [ ] Verify stale data banner appears after 5 minutes
- [ ] Test refresh button functionality

### Accessibility
- [ ] Test with screen reader (NVDA/JAWS/VoiceOver)
- [ ] Navigate entire app with keyboard only
- [ ] Verify all interactive elements have focus indicators
- [ ] Check ARIA labels on charts
- [ ] Test help popovers with keyboard
- [ ] Verify tooltips are keyboard accessible

### Charts & Visualization
- [ ] Hover over charts to see tooltips
- [ ] Verify empty charts show empty states
- [ ] Test charts on mobile devices
- [ ] Verify chart ARIA labels with screen reader

### Mobile
- [ ] Test on real mobile devices (iOS/Android)
- [ ] Verify hamburger menu works
- [ ] Check touch targets are 44x44px minimum
- [ ] Test responsive tables (card layout on mobile)
- [ ] Verify no horizontal scrolling

---

## Next Steps

1. **Replace existing components** with enhanced versions
2. **Test on real devices** for mobile responsiveness
3. **Add accessibility testing** with screen readers
4. **Optimize performance** with lazy loading
5. **Add analytics** to track feature usage

---

**Congratulations!** Your application now has a complete, production-ready frontend enhancement system! 🎉
