import { BookOpen, Calendar, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  searchTerm: string;
  filterType: "all" | "course" | "event" | "offered_event";
  filterStatus: "all" | "completed" | "in_progress";
  onRefresh: () => void;
}

export function EmptyState({
  searchTerm,
  filterType,
  filterStatus,
  onRefresh,
}: EmptyStateProps) {
  let message = "No activities found.";
  if (filterType !== "all") {
    const typeName =
      filterType === "offered_event" ? "offered events" : `${filterType}s`;
    message = `No ${typeName} found matching your current filters.`;
  }

  return (
    <div className="text-center py-10 text-gray-500">
      {filterType === "course" ? (
        <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-400" />
      ) : filterType === "event" ? (
        <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-400" />
      ) : (
        <div className="flex justify-center mb-4">
          <BookOpen className="h-12 w-12 text-gray-400 mr-2" />
          <Calendar className="h-12 w-12 text-gray-400" />
        </div>
      )}
      <h3 className="text-xl font-semibold mb-2">No Activities Found</h3>
      <p className="mb-4">
        {searchTerm || filterStatus !== "all" || filterType !== "all"
          ? "Try adjusting your search or filters."
          : message}
      </p>
      <Button
        className="bg-red-600 hover:bg-red-700 text-white"
        onClick={onRefresh}
      >
        <RotateCw className="h-5 w-5 mr-2" />
        Refresh
      </Button>
    </div>
  );
}
