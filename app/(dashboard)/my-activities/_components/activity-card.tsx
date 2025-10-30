import { CpdActivity } from "@/lib/types";
import Link from "next/link";
import {
  Award,
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle,
  Clock3,
  Info,
  MapPin,
} from "lucide-react";

export function ActivityCard({ activity }: { activity: CpdActivity }) {
  const formatDate = (dateString: string | undefined | null) => {
    if (!dateString) return "N/A";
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
    <div className="group rounded-xl border border-gray-200 overflow-hidden transition-all hover:shadow-md bg-white flex flex-col h-full">
      <div className="p-4 flex-grow">
        <div className="flex items-center justify-between mb-2">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              activity.activity_type === "course"
                ? "bg-blue-100 text-blue-800"
                : activity.activity_type === "offered_event"
                ? "bg-green-100 text-green-800"
                : "bg-purple-100 text-purple-800"
            }`}
          >
            {activity.activity_type === "course" ? (
              <BookOpen className="mr-1.5 h-4 w-4" />
            ) : (
              <CalendarDays className="mr-1.5 h-4 w-4" />
            )}
            {activity.activity_type === "offered_event"
              ? "Offered Event"
              : activity.activity_type.charAt(0).toUpperCase() +
                activity.activity_type.slice(1)}
          </span>
          {activity.is_completed ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              <CheckCircle className="mr-1.5 h-4 w-4" /> Completed
            </span>
          ) : (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
              <Clock3 className="mr-1.5 h-4 w-4" /> In Progress
            </span>
          )}
        </div>

        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-red-600 transition-colors mb-1 truncate">
          <Link
            href={`/${
              activity.activity_type === "course"
                ? "courses"
                : activity.activity_type === "offered_event"
                ? "offered-events"
                : "events"
            }/${activity.slug}`}
          >
            {activity.title}
          </Link>
        </h3>
        <p className="text-sm text-gray-500 mb-3 h-10 overflow-hidden line-clamp-2">
          {activity.description}
        </p>

        <div className="space-y-1 text-sm text-gray-600">
          <div className="flex items-center">
            <Award className="h-4 w-4 mr-2 text-red-500" />
            <span>{activity.cpd_points} CPD Points</span>
          </div>
          <div className="flex items-center">
            <Clock3 className="h-4 w-4 mr-2 text-red-500" />
            <span>{activity.duration_hours} Hours</span>
          </div>
          {(activity.start_date || activity.end_date) && (
            <div className="flex items-center">
              <CalendarDays className="h-4 w-4 mr-2 text-red-500" />
              <span>
                {formatDate(activity.start_date)}
                {activity.end_date && activity.start_date !== activity.end_date
                  ? ` - ${formatDate(activity.end_date)}`
                  : ""}
              </span>
            </div>
          )}
          {activity.activity_type === "course" && activity.provider && (
            <div className="flex items-center">
              <BriefcaseBusiness className="h-4 w-4 mr-2 text-red-500" />
              <span>{activity.provider}</span>
            </div>
          )}
          {activity.activity_type === "event" && activity.location && (
            <div className="flex items-center">
              <MapPin className="h-4 w-4 mr-2 text-red-500" />
              <span>{activity.location}</span>
            </div>
          )}
          {activity.activity_type === "event" && activity.event_type_detail && (
            <div className="flex items-center">
              <Info className="h-4 w-4 mr-2 text-red-500" />
              <span>{activity.event_type_detail}</span>
            </div>
          )}
        </div>
      </div>
      <div className="bg-gray-50 p-4 border-t border-gray-200 mt-auto">
        <Link
          href={`/${
            activity.activity_type === "course"
              ? "courses"
              : activity.activity_type === "offered_event"
              ? "offered-events"
              : "events"
          }/${activity.slug}`}
          className="w-full text-center inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
        >
          View Details
        </Link>
        {activity.activity_type === "course" && activity.certificate && (
          <Link
            href={activity.certificate}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 w-full text-center inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 mr-2"
            >
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
            View Certificate
          </Link>
        )}
      </div>
    </div>
  );
}
