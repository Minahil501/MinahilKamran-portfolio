import { Skeleton } from "@/components/ui/Skeleton";

// Shown while a public route's server component awaits a slower backend
// response — previously nothing rendered at all during that wait.
export default function Loading() {
  return (
    <div className="container-content flex flex-col gap-8 py-24">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-10 w-2/3" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-64 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
