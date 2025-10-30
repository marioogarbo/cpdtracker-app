import { CPDLogEntry } from "@/lib/types";
import { Award, Calendar, Clock3, FileText, User, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function LogEntryCard({ logEntry }: { logEntry: CPDLogEntry }) {
  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch (e) {
      console.log("Error formatting date:", e);
      return "Invalid Date";
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "course":
        return "bg-blue-100 text-blue-800";
      case "workshop":
        return "bg-purple-100 text-purple-800";
      case "seminar":
        return "bg-indigo-100 text-indigo-800";
      case "webinar":
        return "bg-green-100 text-green-800";
      case "conference":
        return "bg-orange-100 text-orange-800";
      case "certification":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="group rounded-lg border border-gray-200 overflow-hidden transition-all hover:shadow-xl bg-white flex flex-col h-full shadow-lg">
      <div className="p-6 flex-grow flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <Badge className={getCategoryColor(logEntry.category)}>
            <FileText className="mr-1.5 h-3 w-3" />
            {logEntry.category_display}
          </Badge>
        </div>

        <h3 className="text-2xl font-semibold text-gray-800 group-hover:text-red-600 transition-colors mb-2 leading-tight">
          {logEntry.title}
        </h3>

        {logEntry.description && (
          <p className="text-sm text-gray-700 mb-6 line-clamp-3 leading-relaxed">
            {logEntry.description}
          </p>
        )}

        <div className="space-y-3 text-sm text-gray-600 mb-6 flex-grow">
          <div className="flex items-center">
            <User className="h-4 w-4 mr-2 text-gray-600" />
            <span className="font-medium">{logEntry.program_name}</span>
          </div>
          <div className="flex items-center">
            <Award className="h-4 w-4 mr-2 text-gray-600" />
            <span>{logEntry.points_claimed} CPD Points</span>
          </div>
          <div className="flex items-center">
            <Clock3 className="h-4 w-4 mr-2 text-gray-600" />
            <span>{logEntry.hours_claimed} Hours</span>
          </div>
          <div className="flex items-center">
            <Calendar className="h-4 w-4 mr-2 text-gray-600" />
            <span>{formatDate(logEntry.date_completed)}</span>
          </div>
          {logEntry.provider && (
            <div className="flex items-center">
              <ExternalLink className="h-4 w-4 mr-2 text-gray-600" />
              <span>{logEntry.provider}</span>
            </div>
          )}
        </div>

        {logEntry.notes && (
          <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded mt-auto">
            <strong>Notes:</strong> {logEntry.notes}
          </div>
        )}
      </div>
    </div>
  );
}
