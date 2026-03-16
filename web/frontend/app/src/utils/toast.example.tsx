/**
 * Toast Utility Functions - Usage Examples
 * 
 * This file demonstrates how to use the toast utility functions
 * throughout the application.
 */

import { Button } from "@/components/ui/button"
import {
  showSuccessToast,
  showErrorToast,
  showWarningToast,
  showInfoToast,
} from "./toast"

export function ToastUtilityExample() {
  return (
    <div className="flex flex-col gap-4 p-8">
      <h2 className="text-2xl font-bold text-white mb-4">
        Toast Utility Functions Examples
      </h2>

      <div className="flex flex-wrap gap-4">
        {/* Basic success toast */}
        <Button
          onClick={() => {
            showSuccessToast({
              title: "Profile updated",
            })
          }}
          className="bg-emerald-500 hover:bg-emerald-600"
        >
          Success (Title Only)
        </Button>

        {/* Success toast with description */}
        <Button
          onClick={() => {
            showSuccessToast({
              title: "Profile updated",
              description: "Your changes have been saved successfully.",
            })
          }}
          className="bg-emerald-500 hover:bg-emerald-600"
        >
          Success (With Description)
        </Button>

        {/* Success toast with action */}
        <Button
          onClick={() => {
            showSuccessToast({
              title: "File uploaded",
              description: "Your document is now available.",
              action: {
                label: "View",
                onClick: () => console.log("View clicked"),
              },
            })
          }}
          className="bg-emerald-500 hover:bg-emerald-600"
        >
          Success (With Action)
        </Button>

        {/* Basic error toast */}
        <Button
          onClick={() => {
            showErrorToast({
              title: "Failed to save",
            })
          }}
          variant="destructive"
        >
          Error (Title Only)
        </Button>

        {/* Error toast with description */}
        <Button
          onClick={() => {
            showErrorToast({
              title: "Failed to save",
              description: "Please try again or contact support.",
            })
          }}
          variant="destructive"
        >
          Error (With Description)
        </Button>

        {/* Error toast with retry action */}
        <Button
          onClick={() => {
            showErrorToast({
              title: "Network error",
              description: "Unable to connect to the server.",
              action: {
                label: "Retry",
                onClick: () => console.log("Retry clicked"),
              },
            })
          }}
          variant="destructive"
        >
          Error (With Retry)
        </Button>

        {/* Basic warning toast */}
        <Button
          onClick={() => {
            showWarningToast({
              title: "Action required",
            })
          }}
          className="bg-amber-500 hover:bg-amber-600"
        >
          Warning (Title Only)
        </Button>

        {/* Warning toast with description */}
        <Button
          onClick={() => {
            showWarningToast({
              title: "Action required",
              description: "Please review your settings before continuing.",
            })
          }}
          className="bg-amber-500 hover:bg-amber-600"
        >
          Warning (With Description)
        </Button>

        {/* Warning toast with action */}
        <Button
          onClick={() => {
            showWarningToast({
              title: "Storage almost full",
              description: "You have used 90% of your storage quota.",
              action: {
                label: "Upgrade",
                onClick: () => console.log("Upgrade clicked"),
              },
            })
          }}
          className="bg-amber-500 hover:bg-amber-600"
        >
          Warning (With Action)
        </Button>

        {/* Basic info toast */}
        <Button
          onClick={() => {
            showInfoToast({
              title: "New feature available",
            })
          }}
          className="bg-blue-500 hover:bg-blue-600"
        >
          Info (Title Only)
        </Button>

        {/* Info toast with description */}
        <Button
          onClick={() => {
            showInfoToast({
              title: "New feature available",
              description: "Check out the latest updates in settings.",
            })
          }}
          className="bg-blue-500 hover:bg-blue-600"
        >
          Info (With Description)
        </Button>

        {/* Info toast with action */}
        <Button
          onClick={() => {
            showInfoToast({
              title: "Maintenance scheduled",
              description: "System will be down for 1 hour tonight.",
              action: {
                label: "Details",
                onClick: () => console.log("Details clicked"),
              },
            })
          }}
          className="bg-blue-500 hover:bg-blue-600"
        >
          Info (With Action)
        </Button>

        {/* Custom duration example */}
        <Button
          onClick={() => {
            showSuccessToast({
              title: "Custom duration",
              description: "This toast will stay for 10 seconds.",
              duration: 10000,
            })
          }}
          variant="outline"
        >
          Custom Duration (10s)
        </Button>

        {/* Multiple toasts example */}
        <Button
          onClick={() => {
            showSuccessToast({ title: "First toast" })
            setTimeout(() => showInfoToast({ title: "Second toast" }), 200)
            setTimeout(
              () =>
                showWarningToast({
                  title: "Third toast",
                  description: "This demonstrates stacking.",
                }),
              400
            )
            setTimeout(
              () =>
                showErrorToast({
                  title: "Fourth toast",
                  description: "Max 3 visible at once.",
                }),
              600
            )
          }}
          variant="outline"
        >
          Show Multiple Toasts
        </Button>
      </div>

      <div className="mt-8 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-2">
          Usage Guidelines
        </h3>
        <ul className="text-sm text-slate-300 space-y-2">
          <li>
            <strong className="text-emerald-400">Success:</strong> Use for
            successful operations (save, upload, delete completed)
          </li>
          <li>
            <strong className="text-red-400">Error:</strong> Use for failed
            operations or errors that need user attention
          </li>
          <li>
            <strong className="text-amber-400">Warning:</strong> Use for
            important information that requires user awareness
          </li>
          <li>
            <strong className="text-blue-400">Info:</strong> Use for general
            information or feature announcements
          </li>
          <li>
            <strong className="text-slate-400">Action Buttons:</strong> Add
            action buttons for quick access to related functionality
          </li>
          <li>
            <strong className="text-slate-400">Descriptions:</strong> Provide
            context and next steps in the description
          </li>
        </ul>
      </div>

      <div className="mt-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-2">
          Default Durations
        </h3>
        <ul className="text-sm text-slate-300 space-y-1">
          <li>
            • Success: <span className="text-emerald-400">3 seconds</span>
          </li>
          <li>
            • Error: <span className="text-red-400">5 seconds</span>
          </li>
          <li>
            • Warning: <span className="text-amber-400">4 seconds</span>
          </li>
          <li>
            • Info: <span className="text-blue-400">3 seconds</span>
          </li>
          <li className="mt-2 text-slate-400">
            All toasts can be manually dismissed by clicking the X button
          </li>
        </ul>
      </div>

      <div className="mt-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-2">
          Code Examples
        </h3>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-slate-400 mb-1">Basic usage:</p>
            <pre className="text-xs bg-slate-900 p-2 rounded text-slate-300 overflow-x-auto">
              {`showSuccessToast({ title: "Profile updated" })`}
            </pre>
          </div>
          <div>
            <p className="text-sm text-slate-400 mb-1">With description:</p>
            <pre className="text-xs bg-slate-900 p-2 rounded text-slate-300 overflow-x-auto">
              {`showErrorToast({
  title: "Failed to save",
  description: "Please try again."
})`}
            </pre>
          </div>
          <div>
            <p className="text-sm text-slate-400 mb-1">With action button:</p>
            <pre className="text-xs bg-slate-900 p-2 rounded text-slate-300 overflow-x-auto">
              {`showWarningToast({
  title: "Storage almost full",
  description: "90% of quota used.",
  action: {
    label: "Upgrade",
    onClick: () => navigate('/billing')
  }
})`}
            </pre>
          </div>
          <div>
            <p className="text-sm text-slate-400 mb-1">Custom duration:</p>
            <pre className="text-xs bg-slate-900 p-2 rounded text-slate-300 overflow-x-auto">
              {`showInfoToast({
  title: "Important notice",
  duration: 10000 // 10 seconds
})`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  )
}
