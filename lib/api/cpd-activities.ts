import api from "./api";
import type { CpdActivity } from "../types";

export async function getCpdActivities(): Promise<{
  status: string;
  data: CpdActivity[] | null;
}> {
  try {
    const res = await api.get("/activities/");
    return { status: "success", data: res.data };
  } catch (error) {
    console.log("Error fetching CPD activities:", error);
    return { status: "error", data: null };
  }
}

// Enhanced API function for organized CPD activities
export async function getEnhancedCpdActivities(params?: {
  search?: string;
  activity_type?: string;
  provider?: string;
  upcoming_only?: boolean;
}): Promise<{
  status: string;
  data: {
    recommended?: CpdActivity[];
    other?: CpdActivity[];
    activities?: CpdActivity[];
    total_count: number;
    recommended_count?: number;
    other_count?: number;
    user_profession?: string;
  } | null;
}> {
  try {
    const searchParams = new URLSearchParams();

    if (params?.search) searchParams.append("search", params.search);
    if (params?.activity_type && params.activity_type !== "all") {
      searchParams.append("activity_type", params.activity_type);
    }
    if (params?.provider) searchParams.append("provider", params.provider);
    if (params?.upcoming_only) searchParams.append("upcoming_only", "true");

    const queryString = searchParams.toString();
    const url = `/activities/enhanced/${queryString ? `?${queryString}` : ""}`;

    const res = await api.get(url);
    return { status: "success", data: res.data };
  } catch (error) {
    console.log("Error fetching enhanced CPD activities:", error);
    return { status: "error", data: null };
  }
}

export async function getCpdActivityById(id: string): Promise<{
  status: string;
  data: CpdActivity | null;
}> {
  try {
    const res = await api.get(`/activities/${id}/`);
    return { status: "success", data: res.data };
  } catch (error) {
    console.log("Error fetching CPD activity:", error);
    return { status: "error", data: null };
  }
}

// Provider-specific API functions
export async function getProviderActivities(): Promise<{
  status: string;
  data: CpdActivity[] | null;
}> {
  try {
    const res = await api.get("/activities/my/");
    return { status: "success", data: res.data };
  } catch (error) {
    console.log("Error fetching provider activities:", error);
    return { status: "error", data: null };
  }
}

export async function createProviderCPDActivity(payload: {
  title: string;
  description: string;
  provider: string;
  activity_type: string;
  start_datetime?: string;
  end_datetime?: string;
  default_points_per_hour: number;
  link?: string;
  recommended_professions?: string[];
  thumbnail?: File;
}): Promise<{
  status: string;
  data?: CpdActivity;
  message?: string;
}> {
  try {
    const formData = new FormData();

    // Add all the fields to FormData
    formData.append("title", payload.title);
    formData.append("description", payload.description);
    formData.append("provider", payload.provider);
    formData.append("activity_type", payload.activity_type);
    formData.append(
      "default_points_per_hour",
      payload.default_points_per_hour.toString()
    );

    // Convert datetime-local format to ISO format with timezone
    if (payload.start_datetime) {
      const startDate = new Date(payload.start_datetime);
      formData.append("start_datetime", startDate.toISOString());
    }
    if (payload.end_datetime) {
      const endDate = new Date(payload.end_datetime);
      formData.append("end_datetime", endDate.toISOString());
    }

    if (payload.link) {
      formData.append("link", payload.link);
    }
    if (payload.thumbnail) {
      formData.append("thumbnail", payload.thumbnail);
    }

    // Add recommended professions
    if (payload.recommended_professions) {
      payload.recommended_professions.forEach((professionId) => {
        formData.append("recommended_professions", professionId);
      });
    }

    console.log("Creating provider CPD activity with payload:", payload);

    const res = await api.post("/activities/create/", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    console.log("Provider CPD activity created successfully:", res.data);

    return { status: "success", data: res.data, message: res.data.message };
  } catch (error: unknown) {
    console.error("Error creating provider CPD activity:", error);
    let errorMessage = "Failed to create activity";

    if (error && typeof error === "object" && "response" in error) {
      const apiError = error as { response?: { data?: { message?: string } } };
      errorMessage = apiError.response?.data?.message || errorMessage;
    }

    return {
      status: "error",
      message: errorMessage,
    };
  }
}

export async function getProviderStats(): Promise<{
  status: string;
  data: {
    total_activities: number;
    pending_activities: number;
    approved_activities: number;
    rejected_activities: number;
  } | null;
}> {
  try {
    const res = await api.get("/activities/stats/");
    return { status: "success", data: res.data };
  } catch (error) {
    console.log("Error fetching provider stats:", error);
    return { status: "error", data: null };
  }
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiError {
  status: number;
  code: string;
  message: string;
  details: ApiErrorDetail[];
  timestamp: string;
  requestId: string;
}

export interface ApiErrorResponse {
  error: ApiError;
}

// New function to get professions for the recommended professions field
export async function getProfessions(): Promise<{
  status: string;
  data: { id: string; name: string }[] | null;
}> {
  try {
    const res = await api.get("/auth/professions/");
    return { status: "success", data: res.data };
  } catch (error) {
    console.error("Error fetching professions:", error);
    return { status: "error", data: null };
  }
}

// Delete a provider CPD activity
export async function deleteProviderCPDActivity(
  id: string
): Promise<{ status: string; error?: string }> {
  try {
    await api.delete(`/activities/${id}/delete/`);
    return { status: "success" };
  } catch (error: unknown) {
    console.error("Error deleting provider CPD activity:", error);
    let errorMessage = "Failed to delete activity";
    if (
      error &&
      typeof error === "object" &&
      "response" in error &&
      typeof (error as { response?: unknown }).response === "object" &&
      (error as { response?: { data?: { message?: string } } }).response?.data
        ?.message
    ) {
      errorMessage = (error as { response: { data: { message: string } } })
        .response.data.message;
    }
    return { status: "error", error: errorMessage };
  }
}
