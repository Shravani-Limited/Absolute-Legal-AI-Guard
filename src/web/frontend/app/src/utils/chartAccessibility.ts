/**
 * Chart Accessibility Utilities
 * 
 * Helpers for making charts accessible to screen readers
 */

/**
 * Generate ARIA label for a chart
 * 
 * @param title - Chart title
 * @param data - Chart data
 * @param dataKey - Key to extract values from data
 * @returns ARIA label string with data summary
 * 
 * @example
 * ```ts
 * const label = generateChartAriaLabel(
 *   'Monthly Revenue',
 *   revenueData,
 *   'revenue'
 * );
 * // Returns: "Monthly Revenue chart. Data ranges from $1,200 to $5,400 with 12 data points."
 * ```
 */
export function generateChartAriaLabel(
  title: string,
  data: any[],
  dataKey: string
): string {
  if (!data || data.length === 0) {
    return `${title} chart. No data available.`;
  }

  const values = data.map((item) => item[dataKey]).filter((v) => v != null);
  
  if (values.length === 0) {
    return `${title} chart. No data available.`;
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const count = values.length;

  return `${title} chart. Data ranges from ${min} to ${max} with ${count} data points.`;
}

/**
 * Generate detailed description for a chart
 * 
 * @param data - Chart data
 * @param dataKey - Key to extract values from data
 * @param labelKey - Key to extract labels from data
 * @returns Detailed description string
 * 
 * @example
 * ```ts
 * const description = generateChartDescription(
 *   revenueData,
 *   'revenue',
 *   'month'
 * );
 * ```
 */
export function generateChartDescription(
  data: any[],
  dataKey: string,
  labelKey: string
): string {
  if (!data || data.length === 0) {
    return 'No data available to display.';
  }

  const descriptions = data
    .map((item) => {
      const label = item[labelKey];
      const value = item[dataKey];
      return value != null ? `${label}: ${value}` : null;
    })
    .filter(Boolean);

  return descriptions.join(', ');
}

/**
 * Calculate chart statistics
 * 
 * @param data - Chart data
 * @param dataKey - Key to extract values from data
 * @returns Statistics object
 */
export function calculateChartStats(data: any[], dataKey: string) {
  if (!data || data.length === 0) {
    return null;
  }

  const values = data.map((item) => item[dataKey]).filter((v) => v != null);
  
  if (values.length === 0) {
    return null;
  }

  const sum = values.reduce((acc, val) => acc + val, 0);
  const avg = sum / values.length;
  const min = Math.min(...values);
  const max = Math.max(...values);

  return {
    count: values.length,
    sum,
    average: avg,
    min,
    max,
  };
}

/**
 * Format chart value for display
 * 
 * @param value - Value to format
 * @param type - Type of value (number, currency, percentage)
 * @returns Formatted string
 */
export function formatChartValue(
  value: number,
  type: 'number' | 'currency' | 'percentage' = 'number'
): string {
  switch (type) {
    case 'currency':
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(value);
    case 'percentage':
      return `${value.toFixed(1)}%`;
    case 'number':
    default:
      return new Intl.NumberFormat('en-US').format(value);
  }
}
