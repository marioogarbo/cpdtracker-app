// This file is responsible for users' CPD log entries management.

import api from "./api";
import type { CreateCPDLogEntryPayload, CPDLogEntry, CPDLogbookEntry } from "../types";

export async function createCpdLogEntry(payload: CreateCPDLogEntryPayload) {
  try {
    // Use JSON payload for the /cpd/create/ endpoint
    console.log("Creating CPD log entry with payload:", payload);
    const res = await api.post("/cpd/create/", payload, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return { status: "success", data: res.data };
  } catch (error: unknown) {
    console.log("Error creating CPD log entry:", error);
    return { status: "error", data: null, errorDetails: error };
  }
}

// Create manual CPD entry (simplified API call)
export async function createManualCpdEntry(data: {
  title: string;
  description: string;
  provider: string;
  hours_spent: number;
  completed_at: string;
  start_datetime: string;
  end_datetime: string;
  program_enrollment_ids: string[];
  program_categories: { [enrollmentId: string]: string };
  notes?: string;
}) {
  return createCpdLogEntry({
    ...data,
    activity_type: "other",
  });
}

// Create catalog CPD entry (simplified API call)
export async function createCatalogCpdEntry(data: {
  cpd_activity: string;
  hours_spent: number;
  completed_at: string;
  start_datetime: string;
  end_datetime: string;
  program_enrollment_ids: string[];
  program_categories: { [enrollmentId: string]: string };
  notes?: string;
}) {
  return createCpdLogEntry(data);
}

// New function to get workflow data for better UX
export async function getCpdLoggingWorkflowData() {
  try {
    const res = await api.get("/cpd/workflow-data/");
    return { status: "success", data: res.data };
  } catch (error: unknown) {
    console.log("Error fetching CPD workflow data:", error);
    return { status: "error", data: null };
  }
}

// New function to preview points calculation with program-specific categories
export async function previewActivityPoints(params: {
  program_enrollment_ids: string[];
  hours_spent: number;
  program_categories: { [enrollmentId: string]: string };
  activity_id?: string;
}) {
  try {
    const queryParams = new URLSearchParams();
    params.program_enrollment_ids.forEach((id) =>
      queryParams.append("program_enrollment_ids[]", id)
    );
    queryParams.append("hours_spent", params.hours_spent.toString());

    // Add program-specific categories
    Object.entries(params.program_categories).forEach(([enrollmentId, category]) => {
      queryParams.append(`program_categories[${enrollmentId}]`, category);
    });

    if (params.activity_id) {
      queryParams.append("activity_id", params.activity_id);
    }

    const res = await api.get(`/cpd/preview-points/?${queryParams.toString()}`);
    return { status: "success", data: res.data };
  } catch (error: unknown) {
    console.log("Error previewing activity points:", error);
    return { status: "error", data: null };
  }
}

export async function getUserCpdLogEntries(): Promise<{
  status: string;
  data: {
    total_hours: number;
    total_cpd_points: number;
    logbook_entries: CPDLogbookEntry[];
  } | null;
}> {
  try {
    const res = await api.get("/cpd/logbook/");
    return { status: "success", data: res.data };
  } catch (error) {
    console.log("Error fetching user CPD log entries:", error);
    return { status: "error", data: null };
  }
}

export async function getEnrollmentCpdLogEntries(enrollmentId: string): Promise<{
  status: string;
  data: {
    total_hours: number;
    total_cpd_points: number;
    logbook_entries: CPDLogEntry[];
  } | null;
}> {
  try {
    const res = await api.get(`/cpd/logbook/?enrollment_id=${enrollmentId}`);
    return { status: "success", data: res.data };
  } catch (error) {
    console.log("Error fetching enrollment CPD log entries:", error);
    return { status: "error", data: null };
  }
}

// New function to get enrollments with program-specific categories
export async function getEnrollmentsWithCategories() {
  try {
    const res = await api.get("/programs/enrollments/categories/");
    return { status: "success", data: res.data };
  } catch (error: unknown) {
    console.log("Error fetching enrollments with categories:", error);
    return { status: "error", data: null };
  }
}

// New function to get categories for a specific program
export async function getProgramCategories(programId: string) {
  try {
    const res = await api.get(`/programs/${programId}/categories/`);
    return { status: "success", data: res.data };
  } catch (error: unknown) {
    console.log("Error fetching program categories:", error);
    return { status: "error", data: null };
  }
}

// New function to get approved CPD activities from catalog
export async function getCpdActivityCatalog() {
  try {
    const res = await api.get("/activities/");
    return { status: "success", data: res.data };
  } catch (error: unknown) {
    console.log("Error fetching CPD activity catalog:", error);
    return { status: "error", data: null };
  }
}

// New function to get CPD activity details
export async function getCpdActivityDetails(activityId: string) {
  try {
    const res = await api.get(`/activities/${activityId}/`);
    return { status: "success", data: res.data };
  } catch (error: unknown) {
    console.log("Error fetching CPD activity details:", error);
    return { status: "error", data: null };
  }
}

// New function to get a specific CPD log entry by ID for editing
export async function getCpdLogEntryById(entryId: string) {
  try {
    const res = await api.get(`/cpd/${entryId}/`);
    return { status: "success", data: res.data };
  } catch (error: unknown) {
    console.log("Error fetching CPD log entry:", error);
    return { status: "error", data: null };
  }
}

// Update an existing CPD log entry
export async function updateCpdLogEntry(
  entryId: string,
  data: {
    title?: string;
    description?: string;
    provider?: string;
    activity_type?: string;
    hours_spent?: number;
    completed_at?: string;
    start_datetime?: string;
    end_datetime?: string;
    notes?: string;
    program_enrollment_ids?: string[];
    program_categories?: { [enrollmentId: string]: string };
  }
) {
  try {
    console.log("Updating CPD log entry with data:", data);
    const res = await api.put(`/cpd/${entryId}/update/`, data, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return { status: "success", data: res.data };
  } catch (error: unknown) {
    console.log("Error updating CPD log entry:", error);
    return { status: "error", data: null, errorDetails: error };
  }
}

// Delete a CPD log entry
export async function deleteCpdLogEntry(entryId: string) {
  try {
    console.log("Deleting CPD log entry:", entryId);
    const res = await api.delete(`/cpd/${entryId}/delete/`);
    return { status: "success", data: res.data };
  } catch (error: unknown) {
    console.log("Error deleting CPD log entry:", error);
    return { status: "error", data: null, errorDetails: error };
  }
}
