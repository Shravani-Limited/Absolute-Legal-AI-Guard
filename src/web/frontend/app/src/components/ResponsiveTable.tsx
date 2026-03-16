import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

/**
 * ResponsiveTable component
 * 
 * Transforms tables to card layout on mobile
 * 
 * Features:
 * - Table layout on desktop
 * - Card layout on mobile (< 768px)
 * - Maintains data structure and readability
 * - Touch-friendly on mobile
 * 
 * @example
 * ```tsx
 * <ResponsiveTable
 *   headers={['Name', 'Email', 'Role']}
 *   data={[
 *     { name: 'John', email: 'john@example.com', role: 'Admin' },
 *   ]}
 *   renderRow={(item) => (
 *     <>
 *       <td>{item.name}</td>
 *       <td>{item.email}</td>
 *       <td>{item.role}</td>
 *     </>
 *   )}
 *   renderCard={(item) => (
 *     <div>
 *       <p><strong>Name:</strong> {item.name}</p>
 *       <p><strong>Email:</strong> {item.email}</p>
 *       <p><strong>Role:</strong> {item.role}</p>
 *     </div>
 *   )}
 * />
 * ```
 */

export interface ResponsiveTableProps<T> {
  /** Table headers */
  headers: string[];
  /** Data array */
  data: T[];
  /** Render function for table row */
  renderRow: (item: T, index: number) => React.ReactNode;
  /** Render function for mobile card */
  renderCard: (item: T, index: number) => React.ReactNode;
  /** Additional className for container */
  className?: string;
  /** Card title accessor (for mobile) */
  getCardTitle?: (item: T) => string;
}

export function ResponsiveTable<T>({
  headers,
  data,
  renderRow,
  renderCard,
  className,
  getCardTitle,
}: ResponsiveTableProps<T>) {
  return (
    <>
      {/* Desktop table view */}
      <div className={cn('hidden md:block overflow-x-auto', className)}>
        <table className="w-full">
          <thead>
            <tr className="border-b">
              {headers.map((header, index) => (
                <th
                  key={index}
                  className="px-4 py-3 text-left text-sm font-semibold"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => (
              <tr key={index} className="border-b hover:bg-muted/50">
                {renderRow(item, index)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card view */}
      <div className={cn('md:hidden space-y-4', className)}>
        {data.map((item, index) => (
          <Card key={index}>
            {getCardTitle && (
              <CardHeader>
                <CardTitle className="text-base">
                  {getCardTitle(item)}
                </CardTitle>
              </CardHeader>
            )}
            <CardContent className={getCardTitle ? '' : 'pt-6'}>
              {renderCard(item, index)}
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
