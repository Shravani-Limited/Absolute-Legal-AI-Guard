import { LoadingSkeleton } from "./LoadingSkeleton"

export default function LoadingSkeletonExample() {
  return (
    <div className="space-y-8 p-8">
      <div>
        <h3 className="text-lg font-semibold mb-4">Card Skeleton</h3>
        <LoadingSkeleton variant="card" />
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Multiple Cards</h3>
        <LoadingSkeleton variant="card" count={2} />
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Table Skeleton</h3>
        <LoadingSkeleton variant="table" count={3} />
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Chart Skeleton</h3>
        <LoadingSkeleton variant="chart" />
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">List Skeleton</h3>
        <LoadingSkeleton variant="list" count={4} />
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Text Skeleton</h3>
        <LoadingSkeleton variant="text" count={3} />
      </div>
    </div>
  )
}
