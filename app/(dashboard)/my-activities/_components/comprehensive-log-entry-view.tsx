import { CPDLogbookEntry } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CalendarDays, Clock, Award, MapPin, Building2, FileText } from "lucide-react";

interface ComprehensiveLogEntryViewProps {
  logEntries: CPDLogbookEntry[];
}

export function ComprehensiveLogEntryView({
  logEntries,
}: ComprehensiveLogEntryViewProps) {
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

  return (
    <div className="space-y-6">
      {logEntries.map((entry) => (
        <Card
          key={entry.id}
          className="shadow-sm hover:shadow-md transition-shadow duration-200"
        >
          <CardHeader className="pb-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg font-semibold text-gray-900 mb-2">
                  {entry.activity_details.title}
                </CardTitle>
                <CardDescription className="text-sm text-gray-600">
                  {entry.activity_details.description && (
                    <div className="mb-2">{entry.activity_details.description}</div>
                  )}
                  <div className="flex items-center gap-4 text-xs">
                    {entry.activity_details.provider && (
                      <div className="flex items-center gap-1">
                        <Building2 className="w-3 h-3" />
                        <span>Provider: {entry.activity_details.provider}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <FileText className="w-3 h-3" />
                      <span>Type: {entry.activity_type_display}</span>
                    </div>
                  </div>
                </CardDescription>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="text-sm text-gray-500 text-right">
                  <div className="flex items-center gap-1">
                    <CalendarDays className="w-3 h-3" />
                    {formatDate(entry.completed_at)}
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Activity Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-sm text-gray-600 mb-1">
                  <Clock className="w-4 h-4" />
                  Hours Spent
                </div>
                <div className="text-lg font-semibold text-gray-900">
                  {entry.hours_spent}
                </div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-sm text-gray-600 mb-1">
                  <Award className="w-4 h-4" />
                  Total Points Earned
                </div>
                <div className="text-lg font-semibold text-green-600">
                  {entry.total_points_earned.toFixed(1)}
                </div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-sm text-gray-600 mb-1">
                  <MapPin className="w-4 h-4" />
                  Programs Applied
                </div>
                <div className="text-lg font-semibold text-blue-600">
                  {entry.program_details.length}
                </div>
              </div>
            </div>

            {/* Activity Schedule (if available) */}
            {(entry.start_datetime || entry.end_datetime) && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <CalendarDays className="w-4 h-4" />
                  Activity Schedule
                </h4>
                <div className="bg-blue-50 rounded-lg p-3">
                  <div className="text-sm text-gray-700">
                    {entry.start_datetime && entry.end_datetime ? (
                      <div>
                        <div className="font-medium">Duration:</div>
                        <div>
                          {new Date(entry.start_datetime).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {" - "}
                          {new Date(entry.end_datetime).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    ) : entry.start_datetime ? (
                      <div>
                        <div className="font-medium">Start Time:</div>
                        <div>
                          {new Date(entry.start_datetime).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="font-medium">End Time:</div>
                        <div>
                          {new Date(entry.end_datetime!).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Program Details */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                <Award className="w-4 h-4" />
                Program Assignments ({entry.program_details.length})
              </h4>
              <div className="space-y-3">
                {entry.program_details.map((detail) => (
                  <div
                    key={detail.id}
                    className="border border-gray-200 rounded-lg p-3 bg-white"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-sm text-gray-900">
                        {detail.enrollment_info.program_name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {detail.enrollment_info.program_provider}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Hours:</span>{" "}
                        <span className="font-medium">
                          {detail.total_hours.toFixed(1)}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Points:</span>{" "}
                        <span className="font-medium text-green-600">
                          {detail.total_points.toFixed(1)}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Rate:</span>{" "}
                        <span className="font-medium">
                          {detail.points_per_hour} pts/hr
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Category:</span>{" "}
                        <span className="font-medium">
                          {detail.applied_criteria_info?.category_name || "Default"}
                        </span>
                      </div>
                    </div>
                    {detail.applied_criteria_info?.description && (
                      <div className="mt-2 text-xs text-gray-500">
                        {detail.applied_criteria_info.description}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
            {entry.notes && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Notes</h4>
                <div className="bg-yellow-50 rounded-lg p-3">
                  <p className="text-sm text-gray-700">{entry.notes}</p>
                </div>
              </div>
            )}

            {/* Evidence */}
            {entry.evidences && entry.evidences.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Supporting Evidence ({entry.evidences.length})
                </h4>
                <div className="space-y-2">
                  {entry.evidences.map((evidence) => (
                    <div
                      key={evidence.id}
                      className="flex items-center gap-2 p-2 bg-gray-50 rounded border"
                    >
                      <FileText className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-700">
                        {evidence.type === "file" ? "File uploaded" : "URL provided"}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(evidence.uploaded_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
