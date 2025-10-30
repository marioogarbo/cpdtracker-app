/*
 * CPD Activity types
 */
export interface CpdActivity {
  id: string;
  title: string;
  slug?: string;
  description?: string | null;
  activity_type: string;
  activity_type_display?: string;
  is_completed: boolean;
  cpd_points: number;
  duration_hours: number;
  start_date?: string | null;
  end_date?: string | null;
  location?: string | null;
  event_type_detail?: string | null;
  certificate?: string | null;
  status: string;
  status_display?: string;
  provider?: string | null;
  start_datetime?: string | null;
  end_datetime?: string | null;
  default_points_per_hour?: number;
  created_at: string;
  updated_at?: string;
  thumbnail?: string | null;
  link?: string | null;
  // Add other relevant fields from your backend model
  program_names?: string[];
  recommended_profession_names?: string[];
  is_created_by_provider?: boolean;
}
