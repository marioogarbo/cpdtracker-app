/*
 * User Program Enrollment types
 */
export interface CredentialingProgram {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  provider: string;
  methodology: string;
  methodology_display: string;
  renewal_frequency: string;
  renewal_period_months: number;
  renewal_period_display: string;
  required_hours_display: number | null;
  required_points_display: number | null;
  allow_carryover: boolean;
  max_carryover_points_display: number | null;
  max_carryover_hours_display: number | null;
  status: string;
  status_display: string;
  created_at: string;
}

export interface DetailedCredentialingProgram extends CredentialingProgram {
  category_rules: CredentialCriteria[];
}

export interface CredentialCriteria {
  id: string;
  category_code: string;
  category_name: string;
  category_description: string | null;
  points_per_hour: number;
  sort_order: number;
}

export interface UserEnrollment {
  id: string; // This is the UserProgramEnrollment ID
  user: string;
  program: string; // Program ID
  program_details: {
    id: string;
    name: string;
    provider: string;
    methodology: string;
    required_points_display?: number | null;
    required_hours_display?: number | null;
    renewal_period_months: number;
    renewal_period_display: string;
  };
  enrollment_date: string;
  cycle_start_date: string;
  cycle_end_date: string;
  status: string;
  is_current_cycle_active: boolean;
  accumulated_hours_display: number | null;
  accumulated_points_display: number | null;
  applied_carryover_hours_display: number | null;
  applied_carryover_points_display: number | null;
  progress_summary: {
    points?: {
      accumulated: number;
      required: number;
      remaining: number;
      percentage: number;
    };
    hours?: {
      accumulated: number;
      required: number;
      remaining: number;
      percentage: number;
    };
  };
}
