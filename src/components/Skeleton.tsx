export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton rounded-2xl ${className}`} />
}

export function MedicineSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl bg-white ring-1 ring-[#ececec]">
      <Skeleton className="mb-0 h-[124px] w-full rounded-none" />
      <div className="p-2">
        <Skeleton className="mb-2 h-3 w-1/3" />
        <Skeleton className="mb-3 h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  )
}

export function CategorySkeleton() {
  return (
    <div className="flex flex-col items-center">
      <Skeleton className="aspect-square w-full rounded-xl" />
      <Skeleton className="mt-1.5 h-3 w-12" />
    </div>
  )
}
