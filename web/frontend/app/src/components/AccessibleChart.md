# AccessibleChart Component

Wrapper for charts with built-in accessibility features and empty states.

## Features

- ARIA labels with automatic data summary
- Detailed descriptions for screen readers
- Empty state when no data available
- Optional help popover
- Responsive sizing (300px mobile, 400px desktop)
- Works with any chart library (Recharts, Chart.js, etc.)

## Usage

### With Recharts

```tsx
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

### With Empty State Action

```tsx
<AccessibleChart
  title="Team Performance"
  data={[]}
  dataKey="score"
  labelKey="member"
  emptyVariant="team"
  emptyAction={{
    label: 'Invite Team Members',
    onClick: () => navigate('/team/invite'),
  }}
>
  <BarChart data={[]} />
</AccessibleChart>
```

### Without Help Popover

```tsx
<AccessibleChart
  title="Simple Chart"
  data={chartData}
  dataKey="value"
  labelKey="label"
>
  <LineChart data={chartData}>
    <Line dataKey="value" />
  </LineChart>
</AccessibleChart>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string` | - | Chart title (required) |
| `description` | `string` | - | Chart description |
| `data` | `any[]` | - | Chart data array (required) |
| `dataKey` | `string` | - | Key to extract values (required) |
| `labelKey` | `string` | - | Key to extract labels (required) |
| `children` | `ReactNode` | - | Chart component (required) |
| `helpContent` | `ReactNode` | - | Help popover content |
| `className` | `string` | - | Additional className |
| `emptyVariant` | `'reports' \| 'team' \| 'billing' \| 'search' \| 'generic'` | `'generic'` | Empty state variant |
| `emptyAction` | `{ label: string, onClick: () => void }` | - | Empty state action button |

## Accessibility Features

### ARIA Labels

Automatically generates descriptive ARIA labels:
```
"Monthly Revenue chart. Data ranges from 3000 to 5000 with 3 data points."
```

### Detailed Descriptions

Creates detailed descriptions for screen readers:
```
"Jan: 4000, Feb: 3000, Mar: 5000"
```

### Screen Reader Only Content

Uses `.sr-only` class to provide detailed descriptions without visual clutter.

### Role and Attributes

- `role="img"` on chart container
- `aria-label` with data summary
- `aria-describedby` linking to detailed description

## Empty States

When `data` is empty or has no items, displays an EmptyState component with:
- Appropriate icon and message
- Optional action button
- Maintains consistent layout

## Responsive Behavior

- Mobile (< 768px): 300px height
- Desktop (≥ 768px): 400px height
- Width: Always 100% of container

## Best Practices

1. Always provide meaningful `title` and `description`
2. Use `helpContent` for complex charts
3. Ensure `dataKey` and `labelKey` match your data structure
4. Provide `emptyAction` to guide users when no data
5. Test with screen readers (NVDA, JAWS, VoiceOver)

## Example with Multiple Series

```tsx
<AccessibleChart
  title="Revenue vs Expenses"
  description="Comparison of revenue and expenses"
  data={financialData}
  dataKey="revenue" // Primary data key for accessibility
  labelKey="month"
  helpContent="Green shows revenue, red shows expenses. Aim for green above red."
>
  <LineChart data={financialData}>
    <Line dataKey="revenue" stroke="green" />
    <Line dataKey="expenses" stroke="red" />
  </LineChart>
</AccessibleChart>
```

## Testing

Test accessibility with:
- NVDA (Windows)
- JAWS (Windows)
- VoiceOver (Mac)
- Chrome DevTools Accessibility Inspector

Verify:
- Chart is announced with data summary
- Detailed description is available
- Help popover is keyboard accessible
- Empty state is properly announced
