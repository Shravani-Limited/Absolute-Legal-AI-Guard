# ContextualTooltip Component

Tooltip with persistence tracking - shows helpful tips that won't repeat after being seen.

## Features

- 500ms delay before showing
- Tracks seen tooltips in localStorage
- Won't show tooltips that have been seen
- Can be reset via utility function
- Fully accessible

## Usage

### Basic Example

```tsx
import { ContextualTooltip } from '@/components/ContextualTooltip';

function UploadButton() {
  return (
    <ContextualTooltip
      id="upload-policy"
      content="Upload your privacy policy for instant compliance analysis"
    >
      <Button>Upload Policy</Button>
    </ContextualTooltip>
  );
}
```

### Force Show (Always Display)

```tsx
<ContextualTooltip
  id="important-feature"
  content="This is always shown"
  forceShow={true}
>
  <Button>Important Action</Button>
</ContextualTooltip>
```

### Custom Delay and Positioning

```tsx
<ContextualTooltip
  id="quick-tip"
  content="Quick tip appears faster"
  delayDuration={200}
  side="right"
  align="start"
>
  <IconButton />
</ContextualTooltip>
```

### Reset Seen Tooltips

```tsx
import { resetSeenTooltips } from '@/components/ContextualTooltip';

function SettingsPage() {
  return (
    <Button onClick={resetSeenTooltips}>
      Reset Tutorial Tips
    </Button>
  );
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `id` | `string` | - | Unique ID for persistence (required) |
| `content` | `ReactNode` | - | Tooltip content (required) |
| `children` | `ReactNode` | - | Element to wrap (required) |
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'top'` | Side to display tooltip |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | Alignment of tooltip |
| `delayDuration` | `number` | `500` | Delay before showing (ms) |
| `forceShow` | `boolean` | `false` | Force show even if seen before |

## Utility Functions

### resetSeenTooltips()

Clears all seen tooltips from localStorage, allowing them to be shown again.

```tsx
import { resetSeenTooltips } from '@/components/ContextualTooltip';

// In settings or help section
<Button onClick={resetSeenTooltips}>
  Show All Tips Again
</Button>
```

## Accessibility

- Uses Radix UI Tooltip primitives
- Keyboard accessible
- Screen reader friendly
- Respects prefers-reduced-motion

## Best Practices

1. Use unique, descriptive IDs for each tooltip
2. Keep content brief and actionable
3. Use for onboarding and feature discovery
4. Don't use for critical information (since it won't show again)
5. Provide a way to reset tooltips in settings

## Storage

Seen tooltips are stored in localStorage as:
```json
{
  "seenTooltips": ["upload-policy", "generate-report", "invite-team"]
}
```
