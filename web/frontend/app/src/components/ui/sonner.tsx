import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position="top-right"
      visibleToasts={3}
      gap={8}
      duration={3000}
      toastOptions={{
        classNames: {
          success: "sonner-success",
          error: "sonner-error",
          warning: "sonner-warning",
          info: "sonner-info",
        },
      }}
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }

/**
 * Toast configuration for Sonner
 * 
 * Position: top-right
 * Max visible toasts: 3
 * Vertical stacking with 8px spacing (gap)
 * 
 * Auto-dismiss durations:
 * - Success: 3000ms (3s)
 * - Error: 5000ms (5s) - set when calling toast.error()
 * - Warning: 4000ms (4s) - set when calling toast.warning()
 * - Info: 3000ms (3s)
 * 
 * Note: The default duration is 3000ms. For error and warning toasts,
 * the duration should be specified when calling the toast function:
 * - toast.error(message, { duration: 5000 })
 * - toast.warning(message, { duration: 4000 })
 * 
 * Requirements: 7.5, 7.6, 7.7, 7.8
 */
