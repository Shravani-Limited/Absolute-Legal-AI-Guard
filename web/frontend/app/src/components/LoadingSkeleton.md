# LoadingSkeleton Component

A flexible skeleton loading component that provides visual placeholders during content loading. Supports multiple variants to match different content layouts.

## Features

- **Multiple Variants**: card, table, chart, list, text
- **Repeatable**: Support for multiple skeletons via `count` prop
- **Glassmorphism Design**: Matches the application's design aesthetic
- **Accessible**: Uses semantic HTML structure
- **Customizable**: Accepts className for additional styling

## Usage

```tsx
import { LoadingSkeleton } from "@/components/LoadingSkeleton"

// Card skeleton
<LoadingSkeleton variant="card" />

// Multiple cards
<LoadingSkeleton variant="card" count={3} />

// Table skeleton
<LoadingSkeleton variant="table" count={5} />

// Chart skeleton
<LoadingSkeleton variant="chart" />

// List skeleton
<LoadingSkeleton variant="list" count={4} />

// Text skeleton
<LoadingSkeleton variant="text" count={2} />
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `"card" \| "table" \| "chart" \| "list" \| "text"` | Required | The type of skeleton to display |
| `count` | `number` | `1` | Number of skeleton instances to render |
| `className` | `string` | `undefined` | Additional CSS classes to apply |

## Variants

### Card
Displays a skeleton matching a typical card layout with title, description, and action buttons.

```tsx
<LoadingSkeleton variant="card" />
```

### Table
Displays a skeleton matching a table row with multiple columns.

```tsx
<LoadingSkeleton variant="table" count={5} />
```

### Chart
Displays a skeleton matching a chart with bars and legend.

```tsx
<LoadingSkeleton variant="chart" />
```

### List
Displays a skeleton matching a list item with avatar and text.

```tsx
<LoadingSkeleton variant="list" count={3} />
```

### Text
Displays a skeleton matching text paragraphs.

```tsx
<LoadingSkeleton variant="text" count={2} />
```

## Best Practices

1. **Match Content Layout**: Choose the variant that best matches your actual content structure
2. **Use Appropriate Count**: Set count to match the expected number of items
3. **Minimum Display Time**: Display skeletons for at least 300ms to prevent flash of loading state
4. **Consistent Styling**: Use className to match your content's spacing and layout

## Accessibility

- Uses semantic HTML structure
- Inherits animation from base Skeleton component
- Provides visual feedback during loading states

## Requirements

Validates Requirements 1.2: "WHEN loading a page with data, THE System SHALL display skeleton placeholders matching the content layout"
