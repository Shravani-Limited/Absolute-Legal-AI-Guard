/**
 * LoadingButton Component Tests
 * 
 * NOTE: This test file requires Vitest and @testing-library/react to be installed.
 * Install with: npm install -D vitest @testing-library/react @testing-library/user-event @testing-library/jest-dom @fast-check/vitest jsdom
 * 
 * Configure vitest in vite.config.ts:
 * ```
 * import { defineConfig } from 'vite'
 * 
 * export default defineConfig({
 *   test: {
 *     globals: true,
 *     environment: 'jsdom',
 *     setupFiles: './src/test/setup.ts',
 *   },
 * })
 * ```
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { LoadingButton } from './LoadingButton'

describe('LoadingButton', () => {
  it('renders children when not loading', () => {
    render(<LoadingButton>Click me</LoadingButton>)
    expect(screen.getByRole('button')).toHaveTextContent('Click me')
  })

  it('shows spinner icon when loading', () => {
    render(<LoadingButton loading>Click me</LoadingButton>)
    const button = screen.getByRole('button')
    // Check for spinner by looking for the svg with animate-spin class
    const spinner = button.querySelector('.animate-spin')
    expect(spinner).toBeInTheDocument()
  })

  it('is disabled when loading', () => {
    render(<LoadingButton loading>Click me</LoadingButton>)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('is disabled when disabled prop is true', () => {
    render(<LoadingButton disabled>Click me</LoadingButton>)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('displays loadingText when provided and loading', () => {
    render(
      <LoadingButton loading loadingText="Processing...">
        Click me
      </LoadingButton>
    )
    expect(screen.getByRole('button')).toHaveTextContent('Processing...')
  })

  it('displays children as loading text when loadingText not provided', () => {
    render(<LoadingButton loading>Click me</LoadingButton>)
    expect(screen.getByRole('button')).toHaveTextContent('Click me')
  })

  it('calls onClick handler when not loading', () => {
    const handleClick = vi.fn()
    render(<LoadingButton onClick={handleClick}>Click me</LoadingButton>)
    fireEvent.click(screen.getByRole('button'))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('does not call onClick handler when loading', () => {
    const handleClick = vi.fn()
    render(
      <LoadingButton loading onClick={handleClick}>
        Click me
      </LoadingButton>
    )
    fireEvent.click(screen.getByRole('button'))
    expect(handleClick).not.toHaveBeenCalled()
  })

  it('supports all button variants', () => {
    const { rerender } = render(<LoadingButton variant="destructive">Delete</LoadingButton>)
    expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'destructive')

    rerender(<LoadingButton variant="outline">Cancel</LoadingButton>)
    expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'outline')

    rerender(<LoadingButton variant="ghost">Ghost</LoadingButton>)
    expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'ghost')
  })

  it('supports all button sizes', () => {
    const { rerender } = render(<LoadingButton size="sm">Small</LoadingButton>)
    expect(screen.getByRole('button')).toHaveAttribute('data-size', 'sm')

    rerender(<LoadingButton size="lg">Large</LoadingButton>)
    expect(screen.getByRole('button')).toHaveAttribute('data-size', 'lg')
  })

  it('forwards ref to button element', () => {
    const ref = { current: null }
    render(<LoadingButton ref={ref}>Click me</LoadingButton>)
    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
  })
})

/**
 * Property-Based Tests
 * 
 * Property 2: Loading buttons are disabled during operations
 * Validates: Requirements 1.3
 */
describe('LoadingButton - Property Tests', () => {
  it.todo('Property 2: Loading buttons are disabled during operations', async () => {
    // This test will be implemented with @fast-check/vitest
    // Example:
    // import { fc } from '@fast-check/vitest'
    // 
    // test.prop([fc.boolean(), fc.string()])('loading buttons are always disabled when loading=true', 
    //   (disabled, text) => {
    //     render(<LoadingButton loading disabled={disabled}>{text}</LoadingButton>)
    //     expect(screen.getByRole('button')).toBeDisabled()
    //   }
    // )
  })
})
