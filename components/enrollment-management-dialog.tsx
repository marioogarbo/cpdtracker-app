"use client";

import React, { useState } from "react";
import { UserEnrollment } from "@/lib/types";
import {
  deleteEnrollment,
  archiveEnrollment,
  reactivateEnrollment,
} from "@/lib/api/setup-credentials";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Trash2, Archive, RotateCcw, AlertTriangle, Info } from "lucide-react";

interface EnrollmentManagementDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  enrollment: UserEnrollment | null;
}

type ActionType = "delete" | "archive" | "reactivate";

export default function EnrollmentManagementDialog({
  isOpen,
  onClose,
  onSuccess,
  enrollment,
}: EnrollmentManagementDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAction = async (actionType: ActionType) => {
    if (!enrollment) return;

    setLoading(true);
    setError(null);

    try {
      let response;

      switch (actionType) {
        case "delete":
          response = await deleteEnrollment(enrollment.id);
          break;
        case "archive":
          response = await archiveEnrollment(enrollment.id);
          break;
        case "reactivate":
          response = await reactivateEnrollment(enrollment.id);
          break;
        default:
          throw new Error("Invalid action");
      }

      if (response.status === "success") {
        onSuccess();
        handleClose();
      } else {
        setError(
          response.message || `Failed to ${actionType} enrollment. Please try again.`
        );
      }
    } catch (error) {
      console.error(`${actionType} enrollment error:`, error);
      setError("An unexpected error occurred. Please try again or contact support.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setError(null);
    onClose();
  };

  const canDelete = enrollment?.status === "active" || enrollment?.status === "completed";
  const canArchive =
    enrollment?.status === "active" || enrollment?.status === "completed";
  const canReactivate = enrollment?.status === "archived";

  if (!enrollment) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-900">
            Manage Enrollment
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            Choose an action for your {enrollment.program_details.name} enrollment
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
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
                <strong>Status:</strong>
                <span
                  className={`ml-1 px-2 py-1 text-xs rounded-full ${
                    enrollment.status === "active"
                      ? "bg-green-100 text-green-800"
                      : enrollment.status === "archived"
                      ? "bg-yellow-100 text-yellow-800"
                      : enrollment.status === "completed"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {enrollment.status.charAt(0).toUpperCase() + enrollment.status.slice(1)}
                </span>
              </p>
              <p>
                <strong>Cycle:</strong>{" "}
                {new Date(enrollment.cycle_start_date).toLocaleDateString()} -{" "}
                {new Date(enrollment.cycle_end_date).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            {canDelete && (
              <button
                onClick={() => handleAction("delete")}
                disabled={loading}
                className="w-full flex items-center gap-3 p-3 text-left border border-red-200 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
              >
                <Trash2 className="h-5 w-5 text-red-600" />
                <div>
                  <div className="font-medium text-red-900">Delete Enrollment</div>
                  <div className="text-sm text-red-700">
                    Hide from view, can re-enroll anytime
                  </div>
                </div>
              </button>
            )}

            {canArchive && (
              <button
                onClick={() => handleAction("archive")}
                disabled={loading}
                className="w-full flex items-center gap-3 p-3 text-left border border-yellow-200 rounded-lg hover:bg-yellow-50 transition-colors disabled:opacity-50"
              >
                <Archive className="h-5 w-5 text-yellow-600" />
                <div>
                  <div className="font-medium text-yellow-900">Archive Enrollment</div>
                  <div className="text-sm text-yellow-700">
                    Hide from view, must delete to re-enroll
                  </div>
                </div>
              </button>
            )}

            {canReactivate && (
              <button
                onClick={() => handleAction("reactivate")}
                disabled={loading}
                className="w-full flex items-center gap-3 p-3 text-left border border-green-200 rounded-lg hover:bg-green-50 transition-colors disabled:opacity-50"
              >
                <RotateCcw className="h-5 w-5 text-green-600" />
                <div>
                  <div className="font-medium text-green-900">Reactivate Enrollment</div>
                  <div className="text-sm text-green-700">Restore to active status</div>
                </div>
              </button>
            )}

            {!canDelete && !canArchive && !canReactivate && (
              <div className="text-center py-4 text-gray-500">
                <Info className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                <p>No actions available for this enrollment status.</p>
              </div>
            )}
          </div>

          {/* Information Note */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex">
              <Info className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  Understanding the Actions
                </h3>
                <div className="mt-2 text-sm text-blue-700 space-y-1">
                  <p>
                    <strong>Delete:</strong> Hides the enrollment but allows re-enrollment
                    anytime
                  </p>
                  <p>
                    <strong>Archive:</strong> Hides the enrollment and prevents
                    re-enrollment until deleted
                  </p>
                  <p>
                    <strong>Reactivate:</strong> Restores an archived enrollment to active
                    status
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex">
                <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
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
            disabled={loading}
            className="flex-1 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Cancel
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
