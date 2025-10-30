/*
 * Event types
 */
export interface Event {
  id: string;
  user: string;
  title: string;
  slug: string;
  description: string;
  event_type: string; // Corrected: ensure this was intended or adjust as needed
  cpd_points: number;
  start_date: string;
  end_date: string;
  duration_hours: number;
  location?: string | null;
  is_virtual: boolean;
  virtual_link?: string | null;
  organizer: string;
  max_attendees?: number;
  // Added based on EventPage logic
  is_completed?: boolean;
  completed_at?: string | null;
}

export interface CreateEventPayload {
  title: string;
  description: string;
  event_type: string;
  cpd_points: number;
  start_date: string; // ISO string
  end_date: string; // ISO string
  duration_hours: number;
  organizer: string;
  location?: string | null;
  is_virtual?: boolean;
  virtual_link?: string | null;
  max_attendees?: number;
  registration_deadline?: string | null;
  is_fia_event?: boolean;
  external_event_id?: string | null;
}

/*
 * Offered Event types
 */
export type OfferedEventTypeChoices =
  | "webinar"
  | "seminar"
  | "conference"
  | "workshop"
  | "other";
export type OfferedEventStatusChoices = "pending" | "approved" | "rejected";

export interface OfferedEvent {
  id: string;
  title: string;
  slug: string;
  description: string;
  event_type: OfferedEventTypeChoices;
  organizer_name: string;
  cpd_points: number; // Decimal in backend
  start_date: string; // DateTime in backend
  end_date: string; // DateTime in backend
  duration_hours: number; // Decimal in backend
  location?: string | null;
  is_virtual: boolean;
  virtual_link?: string | null;
  capacity?: number | null;
  enrollment_link?: string | null;
  status: OfferedEventStatusChoices;
  is_published: boolean;
  disapproval_reason?: string | null;
  approval_date?: string | null; // DateTime in backend
  submission_date: string; // DateTime in backend
  created_by: string; // UUID of the user
  created_at: string; // DateTime in backend
  updated_at: string; // DateTime in backend

  // SerializerMethodFields
  created_by_email: string;
  registration_count: number;
  is_registered: boolean; // Specific to the requesting user
  available_seats: number;
}

export interface CreateOfferedEventPayload {
  title: string;
  description: string;
  event_type: OfferedEventTypeChoices;
  organizer_name: string;
  cpd_points: number;
  start_date: string; // ISO format string
  end_date: string; // ISO format string
  duration_hours: number;
  location?: string | null;
  is_virtual?: boolean;
  virtual_link?: string | null;
  capacity?: number | null;
  enrollment_link?: string | null;
  is_published?: boolean; // Default is false on backend
}

// Event Registration Types
export type EventRegistrationStatusChoices =
  | "registered"
  | "waitlisted"
  | "cancelled"
  | "attended"
  | "no_show";

export interface EventRegistration {
  id: string; // UUID
  event: string; // UUID of OfferedEvent
  user: string; // UUID of User
  user_email: string;
  user_full_name: string;
  event_title: string;
  registration_date: string; // DateTime
  status: EventRegistrationStatusChoices;
  attended: boolean;
  attendance_date?: string | null; // DateTime
  notes?: string | null;
}

export interface CreateEventRegistrationPayload {
  event: string; // UUID of OfferedEvent
  notes?: string | null;
}
