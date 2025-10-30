"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { UserEnrollment, CredentialingProgram } from "@/lib/types";
import { enrollInProgram, getAllEnrollments } from "@/lib/api/setup-credentials";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";

interface EnrollmentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onEnrollmentSuccess: () => void;
  program: CredentialingProgram | null;
}

export default function EnrollmentDialog({
  isOpen,
  onClose,
  onEnrollmentSuccess,
  program,
}: EnrollmentDialogProps) {
  const router = useRouter();
  const [cycleStartDate, setCycleStartDate] = useState<string>("");
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [existingEnrollment, setExistingEnrollment] = useState<UserEnrollment | null>(
    null
  );
  const [checkingExisting, setCheckingExisting] = useState(false);

  // Get today's date in YYYY-MM-DD format for max date validation
  const today = new Date().toISOString().split("T")[0];

  const checkExistingEnrollment = React.useCallback(async () => {
    if (!program) return;

    setCheckingExisting(true);
    try {
      const response = await getAllEnrollments();
      if (response.status === "success" && response.data) {
        const existingForProgram = response.data.find(
          (enrollment: UserEnrollment) => enrollment.program === program.id
        );
        setExistingEnrollment(existingForProgram || null);
      }
    } catch (error) {
      console.error("Error checking existing enrollments:", error);
    } finally {
      setCheckingExisting(false);
    }
  }, [program]);

  React.useEffect(() => {
    if (isOpen && program) {
      // Set default start date to today
      setCycleStartDate(today);
      setError(null);

      // Check for existing active enrollments for this program
      checkExistingEnrollment();
    }
  }, [isOpen, program, today, checkExistingEnrollment]);

  const handleEnroll = async () => {
    if (!program) return;

    // Check for existing enrollments and provide appropriate messaging
    if (existingEnrollment) {
      if (existingEnrollment.status === "active") {
        setError(
          `You already have an active enrollment for ${program.name}. Please manage your existing enrollment from the dashboard.`
        );
      } else if (existingEnrollment.status === "archived") {
        setError(
          `You have an archived enrollment for ${program.name}. Please reactivate or delete the archived enrollment from your dashboard before creating a new one.`
        );
      } else {
        setError(
          `You already have an enrollment for ${program.name} with status: ${existingEnrollment.status}. Please manage your existing enrollment from the dashboard.`
        );
      }
      return;
    }

    if (cycleStartDate && cycleStartDate > today) {
      setError("Cycle start date cannot be in the future");
      return;
    }

    setEnrolling(true);
    setError(null);

    try {
      const payload: { program: string; cycle_start_date?: string } = {
        program: program.id,
      };

      // Always include cycle_start_date to ensure consistency
      if (cycleStartDate) {
        payload.cycle_start_date = cycleStartDate;
      }

      const response = await enrollInProgram(payload);

      if (response.status === "success") {
        onEnrollmentSuccess();
        handleClose();
        // Redirect to dashboard after successful enrollment
        router.push("/dashboard/");
      } else {
        setError(response.message || "Failed to set up credential. Please try again.");
      }
    } catch (error) {
      console.error("Enrollment error:", error);
      setError("An unexpected error occurred. Please try again or contact support.");
    } finally {
      setEnrolling(false);
    }
  };

  const handleClose = () => {
    setCycleStartDate(today);
    setError(null);
    setExistingEnrollment(null);
    onClose();
  };

  if (!program) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-900">
            Set Up Your Credential
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            Complete your enrollment in {program?.name} to start tracking your CPD
            activities.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Existing Enrollment Warning */}
          {existingEnrollment && !checkingExisting && (
            <div
              className={`border rounded-lg p-4 ${
                existingEnrollment.status === "active"
                  ? "bg-blue-50 border-blue-200"
                  : existingEnrollment.status === "archived"
                  ? "bg-orange-50 border-orange-200"
                  : "bg-yellow-50 border-yellow-200"
              }`}
            >
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg
                    className={`h-5 w-5 ${
                      existingEnrollment.status === "active"
                        ? "text-blue-400"
                        : existingEnrollment.status === "archived"
                        ? "text-orange-400"
                        : "text-yellow-400"
                    }`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3 flex-1">
                  <h3
                    className={`text-sm font-medium ${
                      existingEnrollment.status === "active"
                        ? "text-blue-800"
                        : existingEnrollment.status === "archived"
                        ? "text-orange-800"
                        : "text-yellow-800"
                    }`}
                  >
                    {existingEnrollment.status === "active"
                      ? "Active Enrollment Found"
                      : existingEnrollment.status === "archived"
                      ? "Archived Enrollment Found"
                      : "Existing Enrollment Found"}
                  </h3>
                  <div
                    className={`mt-2 text-sm ${
                      existingEnrollment.status === "active"
                        ? "text-blue-700"
                        : existingEnrollment.status === "archived"
                        ? "text-orange-700"
                        : "text-yellow-700"
                    }`}
                  >
                    <p>
                      You{" "}
                      {existingEnrollment.status === "active"
                        ? "are currently enrolled"
                        : "have an enrollment"}{" "}
                      in {program?.name}.
                    </p>
                    <p className="mt-1">
                      <strong>Status:</strong>{" "}
                      {existingEnrollment.status.charAt(0).toUpperCase() +
                        existingEnrollment.status.slice(1)}
                      <br />
                      <strong>Cycle:</strong>{" "}
                      {existingEnrollment.cycle_start_date
                        ? new Date(
                            existingEnrollment.cycle_start_date
                          ).toLocaleDateString()
                        : "Unknown"}{" "}
                      -{" "}
                      {existingEnrollment.cycle_end_date
                        ? new Date(existingEnrollment.cycle_end_date).toLocaleDateString()
                        : "Unknown"}
                    </p>
                    {existingEnrollment.status === "archived" && (
                      <p className="mt-2 text-sm">
                        <strong>Action needed:</strong> To enroll again, you need to
                        either reactivate or delete your archived enrollment from the
                        dashboard.
                      </p>
                    )}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => {
                        handleClose();
                        window.location.href = "/dashboard";
                      }}
                      className={`px-3 py-1 text-xs font-medium rounded-md ${
                        existingEnrollment.status === "active"
                          ? "bg-blue-100 text-blue-800 hover:bg-blue-200"
                          : existingEnrollment.status === "archived"
                          ? "bg-orange-100 text-orange-800 hover:bg-orange-200"
                          : "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                      } transition-colors`}
                    >
                      Go to Dashboard
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!existingEnrollment && !checkingExisting && (
            <>
              {/* Cycle Start Date */}
              <div className="space-y-3">
                <Label
                  htmlFor="cycleStartDate"
                  className="text-base font-medium text-gray-800 block"
                >
                  When did your current CPD cycle begin?
                </Label>
                <Input
                  id="cycleStartDate"
                  type="date"
                  value={cycleStartDate}
                  onChange={(e) => setCycleStartDate(e.target.value)}
                  max={today}
                  disabled={enrolling}
                  className="w-full rounded-md border-gray-300 focus:border-red-500 focus:ring-red-500"
                />
                <p className="text-xs text-gray-500 italic">
                  Select today or a past date. This date cannot be in the future.
                </p>
              </div>

              {/* Information Note */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg
                      className="h-5 w-5 text-blue-400"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-blue-800">
                      Important Information
                    </h3>
                    <div className="mt-2 text-sm text-blue-700">
                      <p>
                        Your cycle end date will be automatically calculated based on the
                        program&apos;s renewal period. You can update this date later from
                        your dashboard if needed.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-red-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{error}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex gap-3 pt-4 border-t bg-gray-50 rounded-b-lg">
          <button
            onClick={handleClose}
            disabled={enrolling}
            className="flex-1 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Cancel
          </button>
          {!existingEnrollment && (
            <button
              onClick={handleEnroll}
              disabled={enrolling || checkingExisting}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {enrolling ? "Setting Up..." : "Set Up Credential"}
            </button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Edit Cycle Dialog Component
interface EditCycleDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdateSuccess: () => void;
  enrollment: UserEnrollment | null;
}

export function EditCycleDialog({
  isOpen,
  onClose,
  onUpdateSuccess,
  enrollment,
}: EditCycleDialogProps) {
  const [cycleStartDate, setCycleStartDate] = useState<string>("");
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get today's date in YYYY-MM-DD format for max date validation
  const today = new Date().toISOString().split("T")[0];

  React.useEffect(() => {
    if (isOpen && enrollment) {
      // Set the current cycle start date as default
      setCycleStartDate(enrollment.cycle_start_date || today);
      setError(null);
    }
  }, [isOpen, enrollment, today]);

  const handleUpdate = async () => {
    if (!enrollment) return;

    if (cycleStartDate && cycleStartDate > today) {
      setError("Cycle start date cannot be in the future");
      return;
    }

    if (cycleStartDate === enrollment.cycle_start_date) {
      setError("Please select a different date to update the cycle");
      return;
    }

    setUpdating(true);
    setError(null);

    try {
      const { updateEnrollmentCycle } = await import("@/lib/api/setup-credentials");
      const response = await updateEnrollmentCycle({
        enrollmentId: enrollment.id,
        cycle_start_date: cycleStartDate,
      });

      if (response.status === "success") {
        onUpdateSuccess();
        handleClose();
      } else {
        setError(
          response.message || "Failed to update cycle start date. Please try again."
        );
      }
    } catch (error) {
      console.error("Update cycle error:", error);
      setError("An unexpected error occurred. Please try again or contact support.");
    } finally {
      setUpdating(false);
    }
  };

  const handleClose = () => {
    setCycleStartDate(today);
    setError(null);
    onClose();
  };

  if (!enrollment) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-900">
            Update Cycle Start Date
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            Change the start date for your {enrollment.program_details.name} enrollment
            cycle.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Enrollment Info */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-800 mb-2">
              Current Enrollment Details
            </h3>
            <div className="text-sm text-gray-600 space-y-1">
              <p>
                <strong>Program:</strong> {enrollment.program_details.name}
              </p>
              <p>
                <strong>Provider:</strong> {enrollment.program_details.provider}
              </p>
              <p>
                <strong>Current Start Date:</strong>{" "}
                {new Date(enrollment.cycle_start_date).toLocaleDateString()}
              </p>
              <p>
                <strong>Current End Date:</strong>{" "}
                {new Date(enrollment.cycle_end_date).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* New Cycle Start Date */}
          <div className="space-y-3">
            <Label
              htmlFor="newCycleStartDate"
              className="text-base font-medium text-gray-800 block"
            >
              New Cycle Start Date
            </Label>
            <Input
              id="newCycleStartDate"
              type="date"
              value={cycleStartDate}
              onChange={(e) => setCycleStartDate(e.target.value)}
              max={today}
              disabled={updating}
              className="w-full rounded-md border-gray-300 focus:border-red-500 focus:ring-red-500"
            />
            <p className="text-xs text-gray-500 italic">
              Select a past date. The cycle end date will be automatically recalculated.
            </p>
          </div>

          {/* Information Note */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-blue-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  What happens when you update?
                </h3>
                <div className="mt-2 text-sm text-blue-700">
                  <ul className="list-disc list-inside space-y-1">
                    <li>
                      The cycle end date will be recalculated based on the program&apos;s
                      renewal period
                    </li>
                    <li>Your accumulated hours/points will remain unchanged</li>
                    <li>
                      This change will affect how your progress is calculated for the new
                      cycle period
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-red-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{error}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex gap-3 pt-4 border-t bg-gray-50 rounded-b-lg">
          <button
            onClick={handleClose}
            disabled={updating}
            className="flex-1 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleUpdate}
            disabled={updating || cycleStartDate === enrollment.cycle_start_date}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {updating ? "Updating..." : "Update Cycle"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
