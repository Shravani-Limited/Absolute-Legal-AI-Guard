# Toast Utility Functions

Convenient wrapper functions for displaying toast notifications with consistent configuration across the application.

## Overview

The toast utility functions provide a simple, type-safe API for showing notifications to users. They wrap the Sonner toast library with pre-configured durations and ensure consistent behavior throughout the application.

## Requirements

- **7.1**: Success actions show success toasts with checkmark icon
- **7.2**: Failed actions show error toasts with X icon
- **7.3**: Info messages show info toasts with info icon
- **7.4**: Warnings show warning toasts with warning icon

## API Reference

### `showSuccessToast(options: ToastOptions): void`

Display a success toast notification with a checkmark icon.

**Default Duration**: 3 seconds

**Parameters**:
- `title` (string, required): Main message
- `description` (string, optional): Additional context
- `action` (object, optional): Action button with `label` and `onClick`
- `duration` (number, optional): Custom duration in milliseconds

**Example**:
```typescript
showSuccessToast({
  title: "Profile updated",
  description: "Your changes have been saved successfully."
})
```

**Example with action**:
```typescript
showSuccessToast({
  title: "File uploaded",
  description: "Your document is now available.",
  action: {
    label: "View",
    onClick: () => navigate('/documents')
  }
})
```

---

### `showErrorToast(options: ToastOptions): void`

Display an error toast notification with an X icon.

**Default Duration**: 5 seconds

**Parameters**:
- `title` (string, required): Main error message
- `description` (string, optional): Additional context or guidance
- `action` (object, optional): Action button (e.g., "Retry")
- `duration` (number, optional): Custom duration in milliseconds

**Example**:
```typescript
showErrorToast({
  title: "Failed to save",
  description: "Please try again or contact support."
})
```

**Example with retry action**:
```typescript
showErrorToast({
  title: "Network error",
  description: "Unable to connect to the server.",
  action: {
    label: "Retry",
    onClick: () => retryOperation()
  }
})
```

---

### `showWarningToast(options: ToastOptions): void`

Display a warning toast notification with a warning triangle icon.

**Default Duration**: 4 seconds

**Parameters**:
- `title` (string, required): Warning message
- `description` (string, optional): Additional context
- `action` (object, optional): Action button for next steps
- `duration` (number, optional): Custom duration in milliseconds

**Example**:
```typescript
showWarningToast({
  title: "Action required",
  description: "Please review your settings before continuing."
})
```

**Example with action**:
```typescript
showWarningToast({
  title: "Storage almost full",
  description: "You have used 90% of your storage quota.",
  action: {
    label: "Upgrade",
    onClick: () => navigate('/billing')
  }
})
```

---

### `showInfoToast(options: ToastOptions): void`

Display an info toast notification with an info icon.

**Default Duration**: 3 seconds

**Parameters**:
- `title` (string, required): Information message
- `description` (string, optional): Additional details
- `action` (object, optional): Action button for more information
- `duration` (number, optional): Custom duration in milliseconds

**Example**:
```typescript
showInfoToast({
  title: "New feature available",
  description: "Check out the latest updates in settings."
})
```

**Example with action**:
```typescript
showInfoToast({
  title: "Maintenance scheduled",
  description: "System will be down for 1 hour tonight.",
  action: {
    label: "Details",
    onClick: () => window.open('/maintenance-info')
  }
})
```

---

## Configuration

The toast system is configured in `src/components/ui/sonner.tsx` with the following settings:

- **Position**: Top-right corner
- **Max Visible Toasts**: 3
- **Vertical Spacing**: 8px between toasts
- **Icons**: Automatically displayed based on toast type
- **Manual Dismiss**: All toasts can be dismissed by clicking the X button

## Usage Guidelines

### When to Use Each Type

- **Success**: Use for completed operations (save, upload, delete, update)
- **Error**: Use for failed operations or errors requiring user attention
- **Warning**: Use for important information that requires user awareness
- **Info**: Use for general information or feature announcements

### Best Practices

1. **Keep titles concise**: Use short, clear messages (e.g., "Profile updated", "Failed to save")
2. **Provide context in descriptions**: Explain what happened and what to do next
3. **Use action buttons wisely**: Add actions for quick access to related functionality
4. **Don't overuse toasts**: Only show toasts for important user feedback
5. **Respect default durations**: Only override duration for exceptional cases

### Examples by Use Case

**Form Submission Success**:
```typescript
showSuccessToast({
  title: "Settings saved",
  description: "Your preferences have been updated."
})
```

**Network Error**:
```typescript
showErrorToast({
  title: "Connection failed",
  description: "Please check your internet connection and try again.",
  action: {
    label: "Retry",
    onClick: () => retryRequest()
  }
})
```

**Storage Warning**:
```typescript
showWarningToast({
  title: "Storage limit approaching",
  description: "You've used 90% of your available storage.",
  action: {
    label: "Manage Storage",
    onClick: () => navigate('/storage')
  }
})
```

**Feature Announcement**:
```typescript
showInfoToast({
  title: "New feature: Dark mode",
  description: "Toggle dark mode in your settings.",
  action: {
    label: "Try it",
    onClick: () => navigate('/settings/appearance')
  }
})
```

## Testing

Unit tests are provided in `src/utils/toast.test.ts`. The tests verify:

- Correct toast type is called (success, error, warning, info)
- Title and description are passed correctly
- Action buttons are configured properly
- Default durations are applied
- Custom durations can override defaults
- Icons are displayed correctly (via toast type)

To run tests (requires vitest setup):
```bash
npm test -- src/utils/toast.test.ts
```

## Related Files

- `src/utils/toast.ts` - Main implementation
- `src/utils/toast.test.ts` - Unit tests
- `src/utils/toast.example.tsx` - Interactive examples
- `src/components/ui/sonner.tsx` - Toast configuration
- `src/components/ui/sonner.example.tsx` - Original Sonner examples

## Migration from Direct Sonner Usage

If you're currently using `toast.success()` directly, you can migrate to the utility functions:

**Before**:
```typescript
import { toast } from "sonner"

toast.success("Profile updated", {
  description: "Your changes have been saved.",
  duration: 3000
})
```

**After**:
```typescript
import { showSuccessToast } from "@/utils/toast"

showSuccessToast({
  title: "Profile updated",
  description: "Your changes have been saved."
})
```

The utility functions provide:
- Consistent default durations
- Type-safe API
- Better documentation
- Easier testing
- Centralized configuration
