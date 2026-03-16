import * as React from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export interface LoadingSkeletonProps {
  variant: "card" | "table" | "chart" | "list" | "text"
  count?: number
  className?: string
}

const LoadingSkeleton = React.forwardRef<HTMLDivElement, LoadingSkeletonProps>(
  ({ variant, count = 1, className }, ref) => {
    const renderSkeleton = () => {
      switch (variant) {
        case "card":
          return (
            <div className={cn("rounded-lg border border-border/50 bg-card/30 backdrop-blur-sm p-6 space-y-4", className)}>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <div className="flex gap-2 pt-2">
                <Skeleton className="h-9 w-24" />
                <Skeleton className="h-9 w-24" />
              </div>
            </div>
          )

        case "table":
          return (
            <div className={cn("space-y-3", className)}>
              <div className="flex gap-4 pb-3 border-b border-border/50">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/4" />
              </div>
              <div className="flex gap-4 items-center">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/4" />
              </div>
            </div>
          )

        case "chart":
          return (
            <div className={cn("rounded-lg border border-border/50 bg-card/30 backdrop-blur-sm p-6 space-y-4", className)}>
              <Skeleton className="h-6 w-1/3" />
              <div className="flex items-end gap-2 h-48">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-36 w-full" />
                <Skeleton className="h-44 w-full" />
                <Skeleton className="h-28 w-full" />
                <Skeleton className="h-38 w-full" />
              </div>
              <div className="flex gap-4 justify-center">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          )

        case "list":
          return (
            <div className={cn("space-y-3", className)}>
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            </div>
          )

        case "text":
          return (
            <div className={cn("space-y-2", className)}>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          )

        default:
          return null
      }
    }

    return (
      <div ref={ref}>
        {Array.from({ length: count }).map((_, index) => (
          <React.Fragment key={index}>
            {renderSkeleton()}
            {index < count - 1 && <div className="my-4" />}
          </React.Fragment>
        ))}
      </div>
    )
  }
)

LoadingSkeleton.displayName = "LoadingSkeleton"

export { LoadingSkeleton }
