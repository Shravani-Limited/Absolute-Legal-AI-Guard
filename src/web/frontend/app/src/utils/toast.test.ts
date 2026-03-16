/**
 * Toast Utility Functions Tests
 * 
 * Tests for the toast notification utility functions.
 * 
 * NOTE: This test file requires Vitest and testing dependencies to be installed.
 * Install with: npm install -D vitest @testing-library/react @testing-library/user-event @testing-library/jest-dom @fast-check/vitest jsdom
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { showSuccessToast, showErrorToast, showWarningToast, showInfoToast } from './toast'
import { toast } from 'sonner'

// Mock the sonner toast module
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  },
}))

describe('Toast Utility Functions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('showSuccessToast', () => {
    it('calls toast.success with title', () => {
      showSuccessToast({ title: 'Success!' })
      
      expect(toast.success).toHaveBeenCalledWith('Success!', {
        description: undefined,
        action: undefined,
        duration: 3000,
      })
    })

    it('calls toast.success with title and description', () => {
      showSuccessToast({
        title: 'Profile updated',
        description: 'Your changes have been saved.',
      })
      
      expect(toast.success).toHaveBeenCalledWith('Profile updated', {
        description: 'Your changes have been saved.',
        action: undefined,
        duration: 3000,
      })
    })

    it('calls toast.success with action button', () => {
      const action = {
        label: 'View',
        onClick: vi.fn(),
      }
      
      showSuccessToast({
        title: 'File uploaded',
        description: 'Your document is ready.',
        action,
      })
      
      expect(toast.success).toHaveBeenCalledWith('File uploaded', {
        description: 'Your document is ready.',
        action,
        duration: 3000,
      })
    })

    it('uses default duration of 3000ms', () => {
      showSuccessToast({ title: 'Success!' })
      
      expect(toast.success).toHaveBeenCalledWith('Success!', expect.objectContaining({
        duration: 3000,
      }))
    })

    it('allows custom duration override', () => {
      showSuccessToast({ title: 'Success!', duration: 5000 })
      
      expect(toast.success).toHaveBeenCalledWith('Success!', expect.objectContaining({
        duration: 5000,
      }))
    })

    it('validates Requirement 7.1: Success toasts show checkmark icon', () => {
      // The icon is configured in sonner.tsx, this test validates the function calls the correct toast type
      showSuccessToast({ title: 'Success!' })
      expect(toast.success).toHaveBeenCalled()
    })
  })

  describe('showErrorToast', () => {
    it('calls toast.error with title', () => {
      showErrorToast({ title: 'Error occurred' })
      
      expect(toast.error).toHaveBeenCalledWith('Error occurred', {
        description: undefined,
        action: undefined,
        duration: 5000,
      })
    })

    it('calls toast.error with title and description', () => {
      showErrorToast({
        title: 'Failed to save',
        description: 'Please try again.',
      })
      
      expect(toast.error).toHaveBeenCalledWith('Failed to save', {
        description: 'Please try again.',
        action: undefined,
        duration: 5000,
      })
    })

    it('calls toast.error with action button', () => {
      const action = {
        label: 'Retry',
        onClick: vi.fn(),
      }
      
      showErrorToast({
        title: 'Network error',
        description: 'Unable to connect.',
        action,
      })
      
      expect(toast.error).toHaveBeenCalledWith('Network error', {
        description: 'Unable to connect.',
        action,
        duration: 5000,
      })
    })

    it('uses default duration of 5000ms', () => {
      showErrorToast({ title: 'Error!' })
      
      expect(toast.error).toHaveBeenCalledWith('Error!', expect.objectContaining({
        duration: 5000,
      }))
    })

    it('allows custom duration override', () => {
      showErrorToast({ title: 'Error!', duration: 10000 })
      
      expect(toast.error).toHaveBeenCalledWith('Error!', expect.objectContaining({
        duration: 10000,
      }))
    })

    it('validates Requirement 7.2: Error toasts show X icon', () => {
      // The icon is configured in sonner.tsx, this test validates the function calls the correct toast type
      showErrorToast({ title: 'Error!' })
      expect(toast.error).toHaveBeenCalled()
    })
  })

  describe('showWarningToast', () => {
    it('calls toast.warning with title', () => {
      showWarningToast({ title: 'Warning!' })
      
      expect(toast.warning).toHaveBeenCalledWith('Warning!', {
        description: undefined,
        action: undefined,
        duration: 4000,
      })
    })

    it('calls toast.warning with title and description', () => {
      showWarningToast({
        title: 'Action required',
        description: 'Please review your settings.',
      })
      
      expect(toast.warning).toHaveBeenCalledWith('Action required', {
        description: 'Please review your settings.',
        action: undefined,
        duration: 4000,
      })
    })

    it('calls toast.warning with action button', () => {
      const action = {
        label: 'Upgrade',
        onClick: vi.fn(),
      }
      
      showWarningToast({
        title: 'Storage almost full',
        description: 'You have used 90% of your quota.',
        action,
      })
      
      expect(toast.warning).toHaveBeenCalledWith('Storage almost full', {
        description: 'You have used 90% of your quota.',
        action,
        duration: 4000,
      })
    })

    it('uses default duration of 4000ms', () => {
      showWarningToast({ title: 'Warning!' })
      
      expect(toast.warning).toHaveBeenCalledWith('Warning!', expect.objectContaining({
        duration: 4000,
      }))
    })

    it('allows custom duration override', () => {
      showWarningToast({ title: 'Warning!', duration: 6000 })
      
      expect(toast.warning).toHaveBeenCalledWith('Warning!', expect.objectContaining({
        duration: 6000,
      }))
    })

    it('validates Requirement 7.4: Warning toasts show warning icon', () => {
      // The icon is configured in sonner.tsx, this test validates the function calls the correct toast type
      showWarningToast({ title: 'Warning!' })
      expect(toast.warning).toHaveBeenCalled()
    })
  })

  describe('showInfoToast', () => {
    it('calls toast.info with title', () => {
      showInfoToast({ title: 'Info message' })
      
      expect(toast.info).toHaveBeenCalledWith('Info message', {
        description: undefined,
        action: undefined,
        duration: 3000,
      })
    })

    it('calls toast.info with title and description', () => {
      showInfoToast({
        title: 'New feature available',
        description: 'Check out the latest updates.',
      })
      
      expect(toast.info).toHaveBeenCalledWith('New feature available', {
        description: 'Check out the latest updates.',
        action: undefined,
        duration: 3000,
      })
    })

    it('calls toast.info with action button', () => {
      const action = {
        label: 'Details',
        onClick: vi.fn(),
      }
      
      showInfoToast({
        title: 'Maintenance scheduled',
        description: 'System will be down tonight.',
        action,
      })
      
      expect(toast.info).toHaveBeenCalledWith('Maintenance scheduled', {
        description: 'System will be down tonight.',
        action,
        duration: 3000,
      })
    })

    it('uses default duration of 3000ms', () => {
      showInfoToast({ title: 'Info!' })
      
      expect(toast.info).toHaveBeenCalledWith('Info!', expect.objectContaining({
        duration: 3000,
      }))
    })

    it('allows custom duration override', () => {
      showInfoToast({ title: 'Info!', duration: 7000 })
      
      expect(toast.info).toHaveBeenCalledWith('Info!', expect.objectContaining({
        duration: 7000,
      }))
    })

    it('validates Requirement 7.3: Info toasts show info icon', () => {
      // The icon is configured in sonner.tsx, this test validates the function calls the correct toast type
      showInfoToast({ title: 'Info!' })
      expect(toast.info).toHaveBeenCalled()
    })
  })

  describe('Edge Cases', () => {
    it('handles empty description', () => {
      showSuccessToast({ title: 'Success!', description: '' })
      
      expect(toast.success).toHaveBeenCalledWith('Success!', expect.objectContaining({
        description: '',
      }))
    })

    it('handles very long titles', () => {
      const longTitle = 'A'.repeat(200)
      showSuccessToast({ title: longTitle })
      
      expect(toast.success).toHaveBeenCalledWith(longTitle, expect.any(Object))
    })

    it('handles very long descriptions', () => {
      const longDescription = 'B'.repeat(500)
      showErrorToast({ title: 'Error', description: longDescription })
      
      expect(toast.error).toHaveBeenCalledWith('Error', expect.objectContaining({
        description: longDescription,
      }))
    })

    it('handles action with empty label', () => {
      const action = {
        label: '',
        onClick: vi.fn(),
      }
      
      showWarningToast({ title: 'Warning', action })
      
      expect(toast.warning).toHaveBeenCalledWith('Warning', expect.objectContaining({
        action,
      }))
    })

    it('handles duration of 0', () => {
      showInfoToast({ title: 'Info', duration: 0 })
      
      expect(toast.info).toHaveBeenCalledWith('Info', expect.objectContaining({
        duration: 0,
      }))
    })

    it('handles negative duration (should still pass through)', () => {
      showSuccessToast({ title: 'Success', duration: -1000 })
      
      expect(toast.success).toHaveBeenCalledWith('Success', expect.objectContaining({
        duration: -1000,
      }))
    })
  })

  describe('Action Button Functionality', () => {
    it('action onClick is callable', () => {
      const onClick = vi.fn()
      const action = {
        label: 'Click me',
        onClick,
      }
      
      showSuccessToast({ title: 'Success', action })
      
      // Get the action passed to toast.success
      const callArgs = vi.mocked(toast.success).mock.calls[0]
      const passedAction = callArgs[1]?.action
      
      // Verify the action was passed correctly
      expect(passedAction).toBe(action)
      
      // Verify onClick can be called
      if (passedAction && 'onClick' in passedAction) {
        passedAction.onClick()
        expect(onClick).toHaveBeenCalledTimes(1)
      }
    })
  })
})

/**
 * Property-Based Tests
 * 
 * These tests validate universal properties across all toast functions.
 * 
 * NOTE: Requires @fast-check/vitest to be installed and configured.
 */
describe('Toast Utility Functions - Property Tests', () => {
  it.todo('Property 28-31: Toast variants display correctly', () => {
    // This will test that each toast function calls the correct toast type
    // with any valid title string
    // 
    // Example with @fast-check/vitest:
    // import { fc } from '@fast-check/vitest'
    // 
    // test.prop([fc.string()])('showSuccessToast always calls toast.success', (title) => {
    //   showSuccessToast({ title })
    //   expect(toast.success).toHaveBeenCalled()
    // })
  })

  it.todo('Property 33-35: Toast auto-dismiss and manual dismiss', () => {
    // This will test that toasts have correct default durations
    // and can be manually dismissed
    // 
    // Example:
    // test.prop([fc.string()])('success toasts default to 3000ms duration', (title) => {
    //   showSuccessToast({ title })
    //   expect(toast.success).toHaveBeenCalledWith(title, expect.objectContaining({
    //     duration: 3000
    //   }))
    // })
  })
})
