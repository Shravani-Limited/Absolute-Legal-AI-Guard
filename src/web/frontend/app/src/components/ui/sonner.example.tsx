/**
 * Example usage of the configured Sonner toast system
 * 
 * This file demonstrates how to use the toast notifications with
 * the configured positioning, behavior, and auto-dismiss durations.
 */

import { toast } from "sonner"
import { Button } from "@/components/ui/button"

export function ToastExample() {
  return (
    <div className="flex flex-col gap-4 p-8">
      <h2 className="text-2xl font-bold text-white mb-4">Toast Examples</h2>
      
      <div className="flex flex-wrap gap-4">
        {/* Success toast - auto-dismisses after 3 seconds */}
        <Button
          onClick={() => {
            toast.success("Operation completed successfully!", {
              description: "Your changes have been saved.",
            })
          }}
          className="bg-emerald-500 hover:bg-emerald-600"
        >
          Show Success Toast (3s)
        </Button>

        {/* Error toast - auto-dismisses after 5 seconds */}
        <Button
          onClick={() => {
            toast.error("An error occurred", {
              description: "Please try again or contact support.",
              duration: 5000, // 5 seconds for errors
            })
          }}
          variant="destructive"
        >
          Show Error Toast (5s)
        </Button>

        {/* Warning toast - auto-dismisses after 4 seconds */}
        <Button
          onClick={() => {
            toast.warning("Warning: Action required", {
              description: "Please review your settings before continuing.",
              duration: 4000, // 4 seconds for warnings
            })
          }}
          className="bg-amber-500 hover:bg-amber-600"
        >
          Show Warning Toast (4s)
        </Button>

        {/* Info toast - auto-dismisses after 3 seconds */}
        <Button
          onClick={() => {
            toast.info("New feature available", {
              description: "Check out the latest updates in settings.",
            })
          }}
          className="bg-blue-500 hover:bg-blue-600"
        >
          Show Info Toast (3s)
        </Button>

        {/* Multiple toasts to demonstrate stacking */}
        <Button
          onClick={() => {
            toast.success("First toast")
            setTimeout(() => toast.info("Second toast"), 200)
            setTimeout(() => toast.warning("Third toast", { duration: 4000 }), 400)
            setTimeout(() => toast.error("Fourth toast (will queue)", { duration: 5000 }), 600)
          }}
          variant="outline"
        >
          Show Multiple Toasts (Max 3 visible)
        </Button>

        {/* Toast with action button */}
        <Button
          onClick={() => {
            toast.success("File uploaded successfully", {
              description: "Your document is now available.",
              action: {
                label: "View",
                onClick: () => console.log("View clicked"),
              },
            })
          }}
          variant="outline"
        >
          Toast with Action
        </Button>
      </div>

      <div className="mt-8 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-2">Configuration Details</h3>
        <ul className="text-sm text-slate-300 space-y-1">
          <li>• Position: <span className="text-emerald-400">top-right</span></li>
          <li>• Max visible toasts: <span className="text-emerald-400">3</span></li>
          <li>• Vertical spacing: <span className="text-emerald-400">8px</span></li>
          <li>• Success duration: <span className="text-emerald-400">3 seconds</span></li>
          <li>• Error duration: <span className="text-red-400">5 seconds</span></li>
          <li>• Warning duration: <span className="text-amber-400">4 seconds</span></li>
          <li>• Info duration: <span className="text-blue-400">3 seconds</span></li>
        </ul>
      </div>
    </div>
  )
}
