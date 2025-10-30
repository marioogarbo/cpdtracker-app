/**
 * Predefined CPD Activity Types
 * These match the backend ACTIVITY_TYPE_CHOICES to ensure consistency
 */

export interface ActivityTypeOption {
  value: string;
  label: string;
}

export const ACTIVITY_TYPE_OPTIONS: ActivityTypeOption[] = [
  { value: "course", label: "Course" },
  { value: "workshop", label: "Workshop" },
  { value: "seminar", label: "Seminar" },
  { value: "webinar", label: "Webinar" },
  { value: "conference", label: "Conference" },
  { value: "certification", label: "Certification" },
  { value: "self_study", label: "Self Study" },
  { value: "mentoring", label: "Mentoring" },
  { value: "research", label: "Research" },
  { value: "other", label: "Other" },
];

/**
 * Get display label for an activity type value
 */
export function getActivityTypeLabel(value: string): string {
  const option = ACTIVITY_TYPE_OPTIONS.find((opt) => opt.value === value);
  return option?.label || value;
}

/**
 * Check if an activity type value is valid
 */
export function isValidActivityType(value: string): boolean {
  return ACTIVITY_TYPE_OPTIONS.some((opt) => opt.value === value);
}
