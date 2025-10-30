import { CPDLogEntry } from "@/lib/types";
import { LogEntryCard } from "./log-entry-card";

interface LogEntryGridViewProps {
  logEntries: CPDLogEntry[];
}

export function LogEntryGridView({ logEntries }: LogEntryGridViewProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {logEntries.map((logEntry) => (
        <LogEntryCard key={`log-entry-${logEntry.id}`} logEntry={logEntry} />
      ))}
    </div>
  );
}
