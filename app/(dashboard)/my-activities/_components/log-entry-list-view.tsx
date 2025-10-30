import { CPDLogEntry } from "@/lib/types";

interface LogEntryListViewProps {
  logEntries: CPDLogEntry[];
}

export function LogEntryListView({ logEntries }: LogEntryListViewProps) {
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
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Title
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Category
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Program
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Hours
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Points
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Date
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {logEntries.map((logEntry) => (
            <tr
              key={`log-entry-${logEntry.id}`}
              className="transition-colors duration-150 hover:bg-gray-50 group"
            >
              <td className="px-6 py-4">
                <div className="text-sm font-medium text-gray-900 group-hover:text-red-600 transition-colors">
                  {logEntry.title}
                </div>
                {logEntry.provider && (
                  <div className="text-xs text-gray-500">
                    Provider: {logEntry.provider}
                  </div>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {logEntry.category_display}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {logEntry.program_name}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {logEntry.hours_claimed}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {logEntry.points_claimed}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatDate(logEntry.date_completed)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
