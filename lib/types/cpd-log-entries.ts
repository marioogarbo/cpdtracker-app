/*
 * CPD Log Entry types
 */

// Program-specific detail for a CPD log entry
export interface CPDLogDetail {
  id: string;
  enrollment_info: {
    id: string;
    program_id: string;
    program_name: string;
    program_provider: string;
    methodology: string;
    cycle_start_date: string;
    cycle_end_date: string;
    status: string;
    is_current_cycle_active: boolean;
  };
  applied_criteria_info?: {
    id: string;
    category_name: string;
    category_code: string;
    points_per_hour: number;
    description: string;
  };
  program_category_code?: string;
  points_per_hour: number;
  total_points: number;
  total_hours: number;
  validated_at?: string;
  created_at: string;
}

// Evidence supporting a CPD log entry
export interface CPDEvidence {
  id: string;
  type: "file" | "url";
  file?: string;
  url?: string;
  uploaded_at: string;
}

// Activity details
export interface CPDActivityDetails {
  id?: string;
  title: string;
  description: string;
  provider: string;
  activity_type: string;
  default_points_per_hour: number;
  is_manual: boolean;
  status: string;
}

// Comprehensive CPD Log Entry (new structure)
export interface CPDLogbookEntry {
  id: string;
  is_manual: boolean;
  activity_type: string;
  activity_type_display: string;
  hours_spent: number;
  completed_at: string;
  start_datetime?: string;
  end_datetime?: string;
  notes?: string;
  activity_details: CPDActivityDetails;
  program_details: CPDLogDetail[];
  evidences: CPDEvidence[];
  total_points_earned: number;
  created_at: string;
  updated_at: string;
}

// Legacy CPD Log Entry (for backward compatibility)
export interface CPDLogEntry {
  id: string;
  user_program_enrollment: string; // ID of UserProgramEnrollment
  user_email: string;
  program_name: string;
  cpd_activity: string | null; // ID of the linked CPDActivity, null for manual entries
  title: string;
  description?: string;
  provider?: string;
  category: string; // Category for this log entry
  category_display: string;
  activity_type: string; // 'manual' or 'catalog'
  date_completed: string; // ISO date string
  hours_spent: string; // Decimal as string from backend
  hours_claimed: string; // Decimal as string from backend (same as hours_spent)
  points_claimed: string; // Decimal as string from backend
  evidence_file?: string; // File path
  evidence_url?: string; // URL
  supporting_evidence?: string; // Combined evidence field (file URL or external URL)
  notes?: string;
  created_at: string; // ISO datetime string
  updated_at: string; // ISO datetime string
}

export interface CreateCPDLogEntryPayload {
  // Activity details (required for manual, optional for catalog)
  title?: string;
  description?: string;
  provider?: string;

  // Timing
  hours_spent: number;
  completed_at: string; // ISO date string (YYYY-MM-DD)
  start_datetime?: string; // ISO datetime string
  end_datetime?: string; // ISO datetime string

  // Program assignment (manual selection)
  program_enrollment_ids: string[]; // User must manually select programs
  program_categories: { [enrollmentId: string]: string }; // Category ID for each program (preferred) or category code (legacy)

  // Activity source
  cpd_activity?: string; // ID if from catalog, undefined for manual
  activity_type?: string; // For manual entries

  // Additional
  notes?: string;
}

// New interfaces for enhanced workflow
export interface CPDWorkflowData {
  user_enrollments: EnrollmentForLogging[];
  available_activities: CPDActivityOption[];
  activity_categories: { value: string; label: string }[];
  recent_log_entries: RecentLogEntry[];
  workflow_info: {
    total_enrollments: number;
    available_activities_count: number;
    user_profession: string | null;
  };
}

export interface EnrollmentForLogging {
  id: string;
  program_id: string;
  program_name: string;
  program_provider: string;
  methodology: string;
  cycle_start_date: string;
  cycle_end_date: string;
  is_active: boolean;
  accumulated_hours_display: number | null;
  accumulated_points_display: number | null;
}

export interface CPDActivityOption {
  id: string;
  title: string;
  provider: string;
  activity_type: string;
  activity_type_display: string;
  default_points_per_hour: number;
  start_datetime: string | null;
  end_datetime: string | null;
  description: string;
  applicable_programs: string[];
}

export interface RecentLogEntry {
  id: string;
  title: string;
  provider: string;
  hours_spent: number;
  completed_at: string;
  activity_type: string;
}

// Enhanced types for program-specific categories workflow
export interface EnrollmentWithCategories {
  enrollment_id: string;
  program_id: string;
  program_name: string;
  program_provider: string;
  methodology: string;
  cycle_start_date: string;
  cycle_end_date: string;
  is_active: boolean;
  accumulated_hours: number;
  accumulated_points: number;
  categories: ProgramCategory[];
}

export interface ProgramCategory {
  id: string; // Use string ID for CustomShortUUIDField (like 'rule_xyz...')
  category_code: string;
  category_name: string;
  category_description: string;
  points_per_hour: number;
  sort_order: number;
}

export interface EnrollmentsWithCategoriesResponse {
  enrollments: EnrollmentWithCategories[];
  total_enrollments: number;
}

// CPD Activity Catalog types
export interface CPDActivityCatalogItem {
  id: string;
  title: string;
  description: string;
  provider: string;
  activity_type: string;
  activity_type_display: string;
  default_points_per_hour: number;
  start_datetime: string | null;
  end_datetime: string | null;
  status: string;
  is_manual: boolean;
  created_at: string;
}

// Activity points preview types
export interface ActivityPointsPreview {
  activity_title: string;
  activity_category: string;
  hours_spent: number;
  program_calculations: ProgramPointCalculation[];
  total_points_all_programs: number;
}

export interface ProgramPointCalculation {
  enrollment_id: string;
  program_name: string;
  program_methodology: string;
  hours_counted: number;
  points_per_hour: number;
  total_points: number;
  current_accumulated_hours: number;
  current_accumulated_points: number;
}
