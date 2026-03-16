# LoadingButton Component

A button component that extends the standard shadcn/ui Button with loading state support. When loading, it displays a spinner icon and disables user interaction.

## Features

- ✅ Extends existing Button component with all variants and sizes
- ✅ Shows animated spinner icon (Loader2 from lucide-react) when loading
- ✅ Automatically disables button during loading state
- ✅ Supports custom loading text via `loadingText` prop
- ✅ Maintains glassmorphism design aesthetic
- ✅ Full TypeScript support with proper type inference
- ✅ Forwards refs to underlying button element

## Installation

The component is already created at `src/components/LoadingButton.tsx` and uses:
- `@/components/ui/button` - Base Button component
- `lucide-react` - For Loader2 spinner icon
- `class-variance-authority` - For variant types

## Usage

### Basic Usage

```tsx
import { LoadingButton } from "@/components/LoadingButton"

function MyComponent() {
  const [isLoading, setIsLoading] = useState(false)

  const handleClick = async () => {
    setIsLoading(true)
    try {
      await someAsyncOperation()
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <LoadingButton loading={isLoading} onClick={handleClick}>
      Submit
    </LoadingButton>
  )
}
```

### With Custom Loading Text

```tsx
<LoadingButton 
  loading={isLoading} 
  loadingText="Processing..."
  onClick={handleSubmit}
>
  Submit Form
</LoadingButton>
```

### With Different Variants

```tsx
{/* Destructive variant for dangerous actions */}
<LoadingButton 
  variant="destructive" 
  loading={isDeleting}
  loadingText="Deleting..."
>
  Delete Account
</LoadingButton>

{/* Outline variant */}
<LoadingButton variant="outline" loading={isSaving}>
  Save Changes
</LoadingButton>

{/* Ghost variant */}
<LoadingButton variant="ghost" loading={isLoading}>
  Cancel
</LoadingButton>
```

### With Different Sizes

```tsx
<LoadingButton size="sm" loading={isLoading}>Small</LoadingButton>
<LoadingButton size="default" loading={isLoading}>Default</LoadingButton>
<LoadingButton size="lg" loading={isLoading}>Large</LoadingButton>
```

## Props

The LoadingButton accepts all standard button props plus:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `loading` | `boolean` | `false` | When true, shows spinner and disables button |
| `loadingText` | `string` | `undefined` | Optional text to display while loading. If not provided, shows original children |
| `variant` | `"default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| "link"` | `"default"` | Button style variant |
| `size` | `"default" \| "sm" \| "lg" \| "icon" \| "icon-sm" \| "icon-lg"` | `"default"` | Button size |
| `disabled` | `boolean` | `false` | Disables button (independent of loading state) |
| `asChild` | `boolean` | `false` | Render as child component using Radix Slot |

All other standard HTML button attributes are supported (onClick, className, type, etc.)

## Examples

See `src/components/LoadingButton.example.tsx` for a comprehensive demo of all features.

## Testing

Unit tests are available in `src/components/LoadingButton.test.tsx`.

To run tests (after setting up Vitest):
```bash
npm install -D vitest @testing-library/react @testing-library/user-event @testing-library/jest-dom @fast-check/vitest jsdom
npm test
```

## Requirements Validation

This component satisfies:
- **Requirement 1.3**: Button shows spinner icon when loading and is disabled during loading
- **Property 2**: Loading buttons are disabled during operations

## Accessibility

- Button is properly disabled during loading (prevents double-submission)
- Spinner has appropriate ARIA attributes
- Maintains focus management
- Works with keyboard navigation (Enter/Space)

## Design Notes

- Uses Loader2 icon from lucide-react with `animate-spin` class
- Maintains all existing Button component styling and variants
- Integrates seamlessly with glassmorphism design system
- Loading state is visually clear with animated spinner
- Button remains the same size during loading (no layout shift)
