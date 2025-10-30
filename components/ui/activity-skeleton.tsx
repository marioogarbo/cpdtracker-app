import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ActivityCardSkeleton() {
  return (
    <Card className="flex flex-col overflow-hidden rounded-lg shadow-lg bg-white dark:bg-gray-800">
      {/* Image skeleton */}
      <Skeleton className="h-40 w-full" />

      {/* Header skeleton */}
      <CardHeader className="p-3 pb-2">
        {/* Badge skeleton */}
        <div className="flex gap-1 mb-2">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-12" />
        </div>

        {/* Title skeleton */}
        <Skeleton className="h-5 w-full mb-2" />
        <Skeleton className="h-5 w-3/4" />

        {/* Provider skeleton */}
        <Skeleton className="h-4 w-24 mt-1" />
      </CardHeader>

      {/* Content skeleton */}
      <CardContent className="p-3 pt-0">
        {/* Description skeleton */}
        <Skeleton className="h-3 w-full mb-1" />
        <Skeleton className="h-3 w-4/5 mb-2" />

        {/* Date skeleton */}
        <Skeleton className="h-3 w-32" />
      </CardContent>

      {/* Footer skeleton */}
      <CardFooter className="bg-gray-50 dark:bg-gray-700 p-3 border-t dark:border-gray-600">
        <Skeleton className="h-8 w-full" />
      </CardFooter>
    </Card>
  );
}

export function ActivityGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 mt-8">
      {Array.from({ length: count }, (_, i) => (
        <ActivityCardSkeleton key={i} />
      ))}
    </div>
  );
}
