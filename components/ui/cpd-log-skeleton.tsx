import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function CPDLogEntrySkeleton() {
  return (
    <Card className="flex flex-col overflow-hidden rounded-lg shadow-lg bg-white">
      {/* Header skeleton */}
      <CardHeader className="p-4 pb-2">
        {/* Status badge skeleton */}
        <div className="flex gap-2 mb-2">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-16" />
        </div>

        {/* Title skeleton */}
        <Skeleton className="h-6 w-full mb-2" />
        <Skeleton className="h-6 w-3/4" />

        {/* Provider skeleton */}
        <Skeleton className="h-4 w-32 mt-1" />
      </CardHeader>

      {/* Content skeleton */}
      <CardContent className="p-4 pt-0 flex-1">
        {/* Description skeleton */}
        <Skeleton className="h-4 w-full mb-1" />
        <Skeleton className="h-4 w-5/6 mb-1" />
        <Skeleton className="h-4 w-4/5 mb-3" />

        {/* Date and hours skeleton */}
        <div className="flex justify-between items-center">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
      </CardContent>

      {/* Footer skeleton */}
      <CardFooter className="bg-gray-50 p-4 border-t">
        <div className="flex justify-between items-center w-full">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-8 w-16" />
        </div>
      </CardFooter>
    </Card>
  );
}

export function CPDLogEntryGridSkeleton({ count = 9 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <CPDLogEntrySkeleton key={i} />
      ))}
    </div>
  );
}

export function CPDLogEntryListSkeleton({ count = 9 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }, (_, i) => (
        <Card key={i} className="border rounded-lg shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                {/* Status and category badges */}
                <div className="flex gap-2 mb-2">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-5 w-16" />
                </div>

                {/* Title */}
                <Skeleton className="h-6 w-2/3 mb-2" />

                {/* Provider */}
                <Skeleton className="h-4 w-32 mb-2" />

                {/* Description */}
                <Skeleton className="h-4 w-full mb-1" />
                <Skeleton className="h-4 w-4/5 mb-3" />

                {/* Date and hours */}
                <div className="flex gap-4">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-28" />
                </div>
              </div>

              {/* Action button */}
              <Skeleton className="h-8 w-16 ml-4" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
