import type { CategoryInfo, providerProfile } from "./common";

/*
 * Course types
 */

// This interface represents the data structure as returned by the backend API (matches CourseSerializer)
export interface UserCourse {
  id: string;
  user: string; // email of the user
  title: string;
  slug: string;
  description: string;
  provider: string;
  start_date: string; // Format: "YYYY-MM-DD"
  end_date: string; // Format: "YYYY-MM-DD"
  duration_hours: number; // Decimal from backend, number in JSON
  cpd_points: number; // Decimal from backend, number in JSON
  certificate: string | null; // URL to the certificate file
  is_completed: boolean;
  completed_at: string | null; // ISO datetime string or null
  created_at: string; // ISO datetime string
  updated_at: string; // ISO datetime string
}

// This interface is for the frontend state in CoursePage, potentially with transformed fields
export interface Course {
  id: string;
  user: string;
  title: string;
  slug: string;
  description: string;
  cpd_points: string; // Converted to string for display consistency
  provider: string;
  start_date: string | null;
  end_date: string | null;
  duration_hours: string | null; // Converted to string for display consistency
  certificate?: string | null;
  is_completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;

  // Optional fields used in page.tsx, which might not be part of the core UserCourse model
  // These might come from a different data source or an aggregation.
  thumbnail?: string;
  category?: CategoryInfo; // Assumes CategoryInfo is defined elsewhere
  difficulty?: string;
  instructor?: providerProfile; // Assumes ProviderProfile is defined elsewhere
  enrollment_count?: number;
}

export interface CreateCoursePayload {
  title: string;
  description: string;
  provider: string;
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  duration_hours: string; // Send as string, backend DecimalField can parse
  cpd_points: string; // Send as string
  certificate?: File | null;
}

/*
 * Offered Course types
 */
export interface OfferedCourse {
  id: string;
  title: string;
  slug: string;
  description: string;
  provider: string;
  cpd_points: number;
  start_date: string;
  end_date: string;
  duration_hours: number;
  capacity?: number;
  mode: "online" | "in_person" | "hybrid";
  enrollment_link?: string;
  status: "pending" | "approved" | "rejected";
  is_published: boolean;
  disapproval_reason?: string;
  approval_date?: string;
  submission_date: string;
  created_by: string; // User ID
  created_at: string;
  updated_at: string;
}

export interface CreateOfferedCoursePayload {
  title: string;
  description: string;
  provider: string;
  cpd_points: number;
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  duration_hours: number;
  capacity?: number;
  mode: "online" | "in_person" | "hybrid";
  enrollment_link?: string;
}
