import * as React from "react"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

export interface LoadingOverlayProps {
  visible: boolean
  message?: string
  className?: string
}

const LoadingOverlay = React.forwardRef<HTMLDivElement, LoadingOverlayProps>(
  ({ visible, message, className }, ref) => {
    if (!visible) return null

    return (
      <div
        ref={ref}
        role="status"
        aria-live="polite"
        aria-busy={visible}
        className={cn(
          "fixed inset-0 z-50 flex items-center justify-center",
          "bg-black/60 backdrop-blur-md",
          "animate-fade-in",
          className
        )}
      >
        <div className="flex flex-col items-center gap-4 p-8 rounded-lg bg-slate-900/90 backdrop-blur-xl border border-slate-700/50 shadow-2xl">
          <Loader2
            className="size-8 animate-spin text-emerald-500"
            aria-hidden="true"
          />
          {message && (
            <p className="text-sm text-slate-300 text-center max-w-xs">
              {message}
            </p>
          )}
          <span className="sr-only">
            {message || "Loading, please wait..."}
          </span>
        </div>
      </div>
    )
  }
)

LoadingOverlay.displayName = "LoadingOverlay"

export { LoadingOverlay }
