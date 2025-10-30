/*
 * Provider and Category Info types for detailed views
 */
export interface providerProfile {
  name: string | null;
  avatar?: string | null;
  bio?: string | null;
}

export interface CategoryInfo {
  name: string | null;
  // Potentially add other category fields like id, slug if available/needed
}

/*
 * Reminder Item types
 */
export interface ReminderItem {
  activity_type: "course" | "event" | "offered_event";
  title: string;
  slug: string;
  relevant_date: string; // ISO 8601 datetime string
  status: "upcoming" | "missed";
}
