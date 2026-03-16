# Frontend Enhancements - Quick Reference

## 🚀 Quick Start

```bash
# 1. Import what you need
import { LoadingButton } from '@/components/LoadingButton';
import { CommandPalette } from '@/components/CommandPalette';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

# 2. Use in your components
<LoadingButton loading={isLoading} onClick={handleSave}>
  Save Changes
</LoadingButton>

# 3. Press Ctrl+K to test command palette
# 4. Press ? to view keyboard shortcuts
```

---

## 📦 All Components

### Loading States
```tsx
<LoadingButton loading={isLoading}>Save</LoadingButton>
<LoadingSkeleton variant="card" count={3} />
<LoadingOverlay visible={isLoading} message="Processing..." />
```

### Forms
```tsx
<FormField
  name="email"
  label="Email"
  value={value}
  onChange={handleChange}
  error={error}
  isValid={isValid}
/>
<PasswordStrengthIndicator password={password} />
```

### Empty States
```tsx
<EmptyState
  variant="reports"
  action={{ label: "Generate Report", onClick: handleGenerate }}
/>
```

### Dialogs
```tsx
const { confirm, dialog } = useConfirmationDialog();
await confirm({
  title: "Delete Item",
  description: "Are you sure?",
  variant: "destructive",
  onConfirm: handleDelete,
});
```

### Navigation
```tsx
<MobileNav logo={<Logo />}>
  <MobileNavItem label="Dashboard" icon={<Icon />} onClick={...} />
</MobileNav>
```

### Tables
```tsx
<ResponsiveTable
  headers={['Name', 'Email']}
  data={users}
  renderRow={(user) => <><td>{user.name}</td></>}
  renderCard={(user) => <div>{user.name}</div>}
/>
```

### Profile
```tsx
<ProfileSettings />
```

### Charts
```tsx
<AccessibleChart
  title="Revenue"
  data={data}
  dataKey="revenue"
  labelKey="month"
  helpContent="Revenue over time"
>
  <AreaChart data={data}>
    <Area dataKey="revenue" />
  </AreaChart>
</AccessibleChart>
```

### Help & Tooltips
```tsx
<HelpPopover
  title="Feature"
  content="Explanation..."
/>

<ContextualTooltip
  id="unique-id"
  content="Helpful tip"
>
  <Button>Action</Button>
</ContextualTooltip>
```

### Offline Support
```tsx
<OfflineIndicator />

<OnlineOnly message="Requires internet">
  <Button>Submit</Button>
</OnlineOnly>

<StaleDataBanner
  isStale={isStale}
  onRefresh={refresh}
  isRefreshing={isRefreshing}
/>
```

---

## 🎣 All Hooks

### Form Validation
```tsx
const { values, errors, touched, handleChange, handleBlur, handleSubmit } =
  useFormValidation({
    initialValues: { email: '' },
    schema: z.object({ email: z.string().email() }),
    onSubmit: async (values) => { ... },
  });
```

### Keyboard Shortcuts
```tsx
useKeyboardShortcut({
  key: 'k',
  ctrlKey: true,
  action: () => setOpen(true),
  description: 'Open command palette',
});
```

### Network Status
```tsx
const { isOnline, isOffline } = useNetworkStatus();
```

### Debouncing
```tsx
const debouncedValue = useDebounce(value, 300);
```

### Stale Data
```tsx
const { isStale, refresh, isRefreshing } = useStaleData({
  maxAge: 5 * 60 * 1000,
  onRefresh: fetchData,
});
```

---

## 🛠️ All Utilities

### Toast Notifications
```tsx
import { showSuccessToast, showErrorToast, showWarningToast, showInfoToast } from '@/utils/toast';

showSuccessToast({ title: 'Success!', description: 'Saved' });
showErrorToast({ title: 'Error', description: 'Failed' });
showWarningToast({ title: 'Warning', description: 'Check this' });
showInfoToast({ title: 'Info', description: 'FYI' });
```

### Network Retry
```tsx
import { fetchWithRetry } from '@/utils/networkRetry';

const response = await fetchWithRetry('/api/data', {
  method: 'POST',
  body: JSON.stringify(data),
}, {
  maxRetries: 3,
  onRetry: (attempt, delay) => console.log(`Retry ${attempt}`),
});
```

### Offline Queue
```tsx
import { queueRequest, setupOfflineQueue } from '@/utils/offlineQueue';

// Setup once in App.tsx
useEffect(() => {
  const cleanup = setupOfflineQueue();
  return cleanup;
}, []);

// Queue requests when offline
queueRequest('/api/submit', {
  method: 'POST',
  body: JSON.stringify(data),
}, {
  description: 'Form submission',
});
```

### Chart Accessibility
```tsx
import { generateChartAriaLabel, formatChartValue } from '@/utils/chartAccessibility';

const label = generateChartAriaLabel('Revenue', data, 'revenue');
const formatted = formatChartValue(1234.56, 'currency'); // "$1,234.56"
```

### Accessibility
```tsx
import { announceToScreenReader, trapFocus } from '@/utils/accessibility';

announceToScreenReader('Data loaded successfully');
trapFocus(modalElement);
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+K` / `Cmd+K` | Open command palette |
| `?` | Show keyboard shortcuts |
| `Esc` | Close modals/dialogs |
| `Tab` | Navigate forward |
| `Shift+Tab` | Navigate backward |
| `Enter` / `Space` | Activate button/link |

---

## 📱 Mobile Breakpoints

```css
/* Mobile: < 768px */
/* Desktop: >= 768px */

/* Usage in Tailwind */
<div className="hidden md:block">Desktop only</div>
<div className="md:hidden">Mobile only</div>
```

---

## ♿ Accessibility Checklist

- [ ] All interactive elements have ARIA labels
- [ ] Focus indicators are visible (2px outline)
- [ ] Keyboard navigation works throughout
- [ ] Screen reader announces dynamic content
- [ ] Touch targets are 44x44px minimum
- [ ] Color contrast meets WCAG 2.1 AA
- [ ] Forms have proper labels
- [ ] Images have alt text
- [ ] Modals trap focus
- [ ] Charts have text alternatives

---

## 🧪 Testing Commands

```bash
# Run tests (once Vitest is setup)
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🔧 Common Patterns

### Async Button
```tsx
const [isLoading, setIsLoading] = useState(false);

const handleSubmit = async () => {
  setIsLoading(true);
  try {
    await submitData();
    showSuccessToast({ title: 'Success!' });
  } catch (error) {
    showErrorToast({ title: 'Error' });
  } finally {
    setIsLoading(false);
  }
};

<LoadingButton loading={isLoading} onClick={handleSubmit}>
  Submit
</LoadingButton>
```

### Form with Validation
```tsx
const { values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting } =
  useFormValidation({
    initialValues: { email: '', password: '' },
    schema: z.object({
      email: z.string().email(),
      password: z.string().min(8),
    }),
    onSubmit: async (values) => {
      await login(values);
    },
  });

<form onSubmit={handleSubmit}>
  <FormField
    name="email"
    label="Email"
    value={values.email}
    onChange={handleChange('email')}
    onBlur={handleBlur('email')}
    error={touched.email ? errors.email : undefined}
  />
  <LoadingButton type="submit" loading={isSubmitting}>
    Sign In
  </LoadingButton>
</form>
```

### Confirmation Dialog
```tsx
const { confirm, dialog } = useConfirmationDialog();

const handleDelete = async () => {
  const confirmed = await confirm({
    title: 'Delete Item',
    description: 'This action cannot be undone.',
    variant: 'destructive',
    confirmText: 'Delete',
    onConfirm: async () => {
      await deleteItem();
    },
  });
};

<>
  <Button onClick={handleDelete} variant="destructive">
    Delete
  </Button>
  {dialog}
</>
```

### Offline-Aware Form
```tsx
const { isOffline } = useNetworkStatus();

const handleSubmit = async (data) => {
  if (isOffline) {
    queueRequest('/api/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    }, {
      description: 'Form submission',
    });
    showInfoToast({
      title: 'Queued',
      description: 'Will submit when online',
    });
    return;
  }
  
  await fetch('/api/submit', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};
```

---

## 📚 Documentation Files

- **INTEGRATION_GUIDE.md** - Step-by-step integration
- **FRONTEND_ENHANCEMENTS_FINAL.md** - Comprehensive summary
- **ALL_PHASES_COMPLETE.md** - Completion summary
- **QUICK_REFERENCE.md** - This file
- **Component .md files** - Individual component guides

---

## 🆘 Troubleshooting

### Tooltips not showing
```tsx
// Check localStorage
localStorage.getItem('seenTooltips'); // Should be array

// Reset tooltips
import { resetSeenTooltips } from '@/components/ContextualTooltip';
resetSeenTooltips();
```

### Offline queue not processing
```tsx
// Verify setup in App.tsx
useEffect(() => {
  const cleanup = setupOfflineQueue();
  return cleanup;
}, []);
```

### Keyboard shortcuts not working
```tsx
// Verify provider wraps app
<KeyboardShortcutProvider>
  <App />
</KeyboardShortcutProvider>
```

### Charts not accessible
```tsx
// Use AccessibleChart wrapper
<AccessibleChart
  title="Chart Title"
  data={data}
  dataKey="value"
  labelKey="label"
>
  <YourChart />
</AccessibleChart>
```

---

## 🎯 Quick Wins

1. **Add loading states** - Replace buttons with LoadingButton
2. **Add empty states** - Use EmptyState for no data
3. **Add confirmations** - Use ConfirmationDialog for deletes
4. **Add keyboard shortcuts** - Wrap app with KeyboardShortcutProvider
5. **Add offline support** - Setup offline queue
6. **Add mobile nav** - Replace nav with MobileNav
7. **Add profile settings** - Use ProfileSettings component
8. **Add help popovers** - Add HelpPopover to complex features
9. **Add accessible charts** - Wrap charts with AccessibleChart
10. **Add network status** - Use OfflineIndicator in nav

---

## 📞 Need Help?

1. Check component .md files for detailed usage
2. Review INTEGRATION_GUIDE.md for examples
3. Check browser console for errors
4. Verify localStorage for persisted data
5. Test with DevTools accessibility inspector

---

**Quick Reference v1.0**  
**Last Updated:** February 15, 2026  
**Status:** Production-Ready ✅

