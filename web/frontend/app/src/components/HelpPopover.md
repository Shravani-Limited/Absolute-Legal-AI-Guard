# HelpPopover Component

Help icon with explanation popover for complex features.

## Features

- Help icon (?) next to complex UI elements
- Explanation popover on click
- Accessible with ARIA attributes
- Customizable positioning and content

## Usage

### Basic Example

```tsx
import { HelpPopover } from '@/components/HelpPopover';

function MyComponent() {
  return (
    <div className="flex items-center gap-2">
      <label>GDPR Compliance</label>
      <HelpPopover
        title="GDPR Compliance"
        content="GDPR requires explicit consent for data processing. Ensure all forms include clear consent checkboxes."
      />
    </div>
  );
}
```

### With Rich Content

```tsx
<HelpPopover
  title="Password Requirements"
  content={
    <div className="space-y-2">
      <p>Your password must contain:</p>
      <ul className="list-disc list-inside space-y-1">
        <li>At least 8 characters</li>
        <li>One uppercase letter</li>
        <li>One lowercase letter</li>
        <li>One number</li>
      </ul>
    </div>
  }
/>
```

### Custom Positioning

```tsx
<HelpPopover
  content="This feature helps you..."
  side="right"
  align="start"
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string` | - | Title of the help content |
| `content` | `ReactNode` | - | Help content to display (required) |
| `className` | `string` | - | Additional className for trigger button |
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'top'` | Side to display popover |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | Alignment of popover |

## Accessibility

- Uses semantic button with `aria-label`
- Popover has `role="dialog"` and `aria-label`
- Keyboard accessible (Enter/Space to open, Escape to close)
- Focus management handled automatically

## Best Practices

1. Use for complex features that need explanation
2. Keep content concise and helpful
3. Place next to the feature it explains
4. Use consistent positioning across your app
5. Don't overuse - only for truly complex features
