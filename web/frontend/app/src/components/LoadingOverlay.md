# LoadingOverlay Component

A full-screen loading overlay component with glassmorphism styling, spinner animation, and optional message display.

## Features

- ✅ Full-screen overlay with backdrop blur
- ✅ Centered spinner with animation
- ✅ Optional loading message
- ✅ Glassmorphism styling matching design system
- ✅ Fade-in/fade-out animations
- ✅ Accessible with ARIA attributes
- ✅ Screen reader support

## Usage

```tsx
import { LoadingOverlay } from '@/components/LoadingOverlay'

function MyComponent() {
  const [isLoading, setIsLoading] = useState(false)

  return (
    <>
      <LoadingOverlay visible={isLoading} message="Loading your data..." />
      {/* Your content */}
    </>
  )
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `visible` | `boolean` | required | Controls whether the overlay is displayed |
| `message` | `string` | `undefined` | Optional message to display below the spinner |
| `className` | `string` | `undefined` | Additional CSS classes to apply to the overlay |

## Examples

### Basic Usage

```tsx
<LoadingOverlay visible={true} />
```

### With Message

```tsx
<LoadingOverlay visible={true} message="Processing your request..." />
```

### With Custom Styling

```tsx
<LoadingOverlay 
  visible={true} 
  message="Uploading files..." 
  className="z-[100]" 
/>
```

## Accessibility

The component includes proper ARIA attributes for screen readers:

- `role="status"` - Indicates a status update
- `aria-live="polite"` - Announces changes to screen readers
- `aria-busy={visible}` - Indicates loading state
- Screen reader text with `.sr-only` class

## Styling

The component uses glassmorphism styling consistent with the design system:

- **Overlay**: `bg-black/60 backdrop-blur-md` - Semi-transparent dark background with blur
- **Content Box**: `bg-slate-900/90 backdrop-blur-xl border border-slate-700/50` - Frosted glass effect
- **Spinner**: `text-emerald-500` - Brand color
- **Animation**: `animate-fade-in` - Smooth fade-in transition (0.6s)

## Requirements

Validates Requirements 1.1:
- WHEN any asynchronous operation begins, THE System SHALL display a loading indicator
- WHEN an operation completes, THE System SHALL remove loading indicators

## Testing

The component includes comprehensive unit tests covering:

- Visibility control
- Message display
- Glassmorphism styling
- Fade animations
- ARIA attributes
- Screen reader support
- Custom className support
- Full-screen positioning

**Note**: Tests require Vitest setup. See `LoadingButton.test.tsx` for setup instructions.

## Design Decisions

1. **Full-screen overlay**: Prevents user interaction during loading operations
2. **Glassmorphism**: Maintains visual consistency with the design system
3. **Fade animations**: Provides smooth visual transitions
4. **Optional message**: Allows contextual feedback without being required
5. **ARIA attributes**: Ensures accessibility for screen reader users
6. **Conditional rendering**: Returns `null` when not visible for optimal performance
