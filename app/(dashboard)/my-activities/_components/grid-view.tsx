import { CpdActivity } from "@/lib/types";
import { ActivityCard } from "./activity-card";

interface GridViewProps {
  activities: CpdActivity[];
}

export function GridView({ activities }: GridViewProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {activities.map((activity) => (
        <ActivityCard key={`activity-${activity.id}`} activity={activity} />
      ))}
    </div>
  );
}
