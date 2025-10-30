// This file is responsible for managing credential setup interactions.

import api from "./api";
import { UserEnrollment } from "../types";

export async function getUserEnrollments(): Promise<{
  status: string;
  data: UserEnrollment[] | null;
}> {
  try {
    const res = await api.get("/programs/enrollments/");
    return { status: "success", data: res.data };
  } catch (error) {
    console.error("Error fetching user enrollments:", error);
    return { status: "error", data: null };
  }
}

export async function getUserActiveEnrollments(): Promise<{
  status: string;
  data: UserEnrollment[] | null;
}> {
  try {
    const res = await api.get("/programs/enrollments/?status=active");
    return { status: "success", data: res.data };
  } catch (error) {
    console.error("Error fetching active enrollments:", error);
    return { status: "error", data: null };
  }
}

export async function enrollInProgram(payload: {
  program: string;
  cycle_start_date?: string;
}): Promise<{
  status: string;
  message?: string;
  errorDetails?: string;
}> {
  try {
    await api.post("/programs/enroll/", {
      program: payload.program,
      cycle_start_date: payload.cycle_start_date,
    });

    return { status: "success" };
  } catch (err: unknown) {
    console.error("Enrollment API error:", err);

    let errorMessage = "An unknown error occurred during enrollment.";

    // Handle axios errors with response data
    if (err && typeof err === "object" && "response" in err) {
      const axiosError = err as {
        response?: {
          data?: {
            message?: string;
            error?: string;
            detail?: string;
          };
        };
        message?: string;
      };
      if (axiosError.response?.data?.message) {
        errorMessage = axiosError.response.data.message;
      } else if (axiosError.response?.data?.error) {
        errorMessage = axiosError.response.data.error;
      } else if (axiosError.response?.data?.detail) {
        errorMessage = axiosError.response.data.detail;
      } else if (axiosError.message) {
        errorMessage = axiosError.message;
      }
    }

    return {
      status: "error",
      message: errorMessage,
      errorDetails: String(err),
    };
  }
}

export async function updateEnrollmentCycle(payload: {
  enrollmentId: string;
  cycle_start_date: string;
}): Promise<{
  status: string;
  message?: string;
  enrollment?: UserEnrollment;
  errorDetails?: string;
}> {
  try {
    const res = await api.patch(
      `/programs/enrollments/${payload.enrollmentId}/update-cycle/`,
      {
        cycle_start_date: payload.cycle_start_date,
      }
    );

    return {
      status: "success",
      message: res.data.message,
      enrollment: res.data.enrollment,
    };
  } catch (err: unknown) {
    console.error("Update enrollment cycle API error:", err);

    let errorMessage = "An unknown error occurred while updating the cycle start date.";

    // Handle axios errors with response data
    if (err && typeof err === "object" && "response" in err) {
      const axiosError = err as {
        response?: {
          data?: {
            message?: string;
            error?: string;
            detail?: string;
          };
        };
        message?: string;
      };
      if (axiosError.response?.data?.message) {
        errorMessage = axiosError.response.data.message;
      } else if (axiosError.response?.data?.error) {
        errorMessage = axiosError.response.data.error;
      } else if (axiosError.response?.data?.detail) {
        errorMessage = axiosError.response.data.detail;
      } else if (axiosError.message) {
        errorMessage = axiosError.message;
      }
    }

    return {
      status: "error",
      message: errorMessage,
      errorDetails: String(err),
    };
  }
}

export async function deleteEnrollment(enrollmentId: string): Promise<{
  status: string;
  message?: string;
  errorDetails?: string;
}> {
  try {
    const res = await api.patch(`/programs/enrollments/${enrollmentId}/manage/`, {
      action: "delete",
    });

    return {
      status: "success",
      message: res.data.message,
    };
  } catch (err: unknown) {
    console.error("Delete enrollment API error:", err);

    let errorMessage = "An unknown error occurred while deleting the enrollment.";

    if (err && typeof err === "object" && "response" in err) {
      const axiosError = err as {
        response?: {
          data?: {
            message?: string;
            error?: string;
            detail?: string;
          };
        };
        message?: string;
      };
      if (axiosError.response?.data?.message) {
        errorMessage = axiosError.response.data.message;
      } else if (axiosError.response?.data?.error) {
        errorMessage = axiosError.response.data.error;
      } else if (axiosError.response?.data?.detail) {
        errorMessage = axiosError.response.data.detail;
      } else if (axiosError.message) {
        errorMessage = axiosError.message;
      }
    }

    return {
      status: "error",
      message: errorMessage,
      errorDetails: String(err),
    };
  }
}

export async function archiveEnrollment(enrollmentId: string): Promise<{
  status: string;
  message?: string;
  errorDetails?: string;
}> {
  try {
    const res = await api.patch(`/programs/enrollments/${enrollmentId}/manage/`, {
      action: "archive",
    });

    return {
      status: "success",
      message: res.data.message,
    };
  } catch (err: unknown) {
    console.error("Archive enrollment API error:", err);

    let errorMessage = "An unknown error occurred while archiving the enrollment.";

    if (err && typeof err === "object" && "response" in err) {
      const axiosError = err as {
        response?: {
          data?: {
            message?: string;
            error?: string;
            detail?: string;
          };
        };
        message?: string;
      };
      if (axiosError.response?.data?.message) {
        errorMessage = axiosError.response.data.message;
      } else if (axiosError.response?.data?.error) {
        errorMessage = axiosError.response.data.error;
      } else if (axiosError.response?.data?.detail) {
        errorMessage = axiosError.response.data.detail;
      } else if (axiosError.message) {
        errorMessage = axiosError.message;
      }
    }

    return {
      status: "error",
      message: errorMessage,
      errorDetails: String(err),
    };
  }
}

export async function reactivateEnrollment(enrollmentId: string): Promise<{
  status: string;
  message?: string;
  errorDetails?: string;
}> {
  try {
    const res = await api.patch(`/programs/enrollments/${enrollmentId}/manage/`, {
      action: "reactivate",
    });

    return {
      status: "success",
      message: res.data.message,
    };
  } catch (err: unknown) {
    console.error("Reactivate enrollment API error:", err);

    let errorMessage = "An unknown error occurred while reactivating the enrollment.";

    if (err && typeof err === "object" && "response" in err) {
      const axiosError = err as {
        response?: {
          data?: {
            message?: string;
            error?: string;
            detail?: string;
          };
        };
        message?: string;
      };
      if (axiosError.response?.data?.message) {
        errorMessage = axiosError.response.data.message;
      } else if (axiosError.response?.data?.error) {
        errorMessage = axiosError.response.data.error;
      } else if (axiosError.response?.data?.detail) {
        errorMessage = axiosError.response.data.detail;
      } else if (axiosError.message) {
        errorMessage = axiosError.message;
      }
    }

    return {
      status: "error",
      message: errorMessage,
      errorDetails: String(err),
    };
  }
}

export async function getArchivedEnrollments(): Promise<{
  status: string;
  data: UserEnrollment[] | null;
}> {
  try {
    const res = await api.get("/programs/enrollments/archived/");
    return { status: "success", data: res.data };
  } catch (error) {
    console.error("Error fetching archived enrollments:", error);
    return { status: "error", data: null };
  }
}

export async function getAllEnrollments(): Promise<{
  status: string;
  data: UserEnrollment[] | null;
}> {
  try {
    const res = await api.get("/programs/enrollments/all/");
    return { status: "success", data: res.data };
  } catch (error) {
    console.error("Error fetching all enrollments:", error);
    return { status: "error", data: null };
  }
}
