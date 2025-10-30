"use client";

import React, { useState } from "react";
import {
  Users,
  BookOpen,
  Calendar,
  Archive,
  RotateCcw,
  MoreVertical,
  Trash2,
} from "lucide-react";
import { UserEnrollment } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ProgramProgressCard from "./program-progress-card";
import {
  deleteEnrollment,
  archiveEnrollment,
  reactivateEnrollment,
} from "@/lib/api/setup-credentials";
import Link from "next/link";

interface ProgramEnrollmentsSectionProps {
  enrollments: UserEnrollment[];
  loading: boolean;
}

type ActionType = "delete" | "archive" | "reactivate";

export default function ProgramEnrollmentsSection({
  enrollments,
  loading,
}: ProgramEnrollmentsSectionProps) {
  const [selectedEnrollment, setSelectedEnrollment] = useState<UserEnrollment | null>(
    null
  );
  const [actionType, setActionType] = useState<ActionType | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAction = async () => {
    if (!selectedEnrollment || !actionType) return;

    setIsProcessing(true);
    setError(null);

    try {
      let response;

      switch (actionType) {
        case "delete":
          response = await deleteEnrollment(selectedEnrollment.id);
          break;
        case "archive":
          response = await archiveEnrollment(selectedEnrollment.id);
          break;
        case "reactivate":
          response = await reactivateEnrollment(selectedEnrollment.id);
          break;
        default:
          throw new Error("Invalid action");
      }

      if (response.status === "success") {
        setShowConfirmDialog(false);
        setSelectedEnrollment(null);
        setActionType(null);
        // Refresh the page to show updated enrollment data
        window.location.reload();
      } else {
        setError(
          response.message || `Failed to ${actionType} enrollment. Please try again.`
        );
      }
    } catch (error) {
      console.error(`${actionType} enrollment error:`, error);
      setError("An unexpected error occurred. Please try again or contact support.");
    } finally {
      setIsProcessing(false);
    }
  };

  const openActionDialog = (enrollment: UserEnrollment, action: ActionType) => {
    setSelectedEnrollment(enrollment);
    setActionType(action);
    setShowConfirmDialog(true);
    setError(null);
  };

  const closeDialog = () => {
    setShowConfirmDialog(false);
    setSelectedEnrollment(null);
    setActionType(null);
    setError(null);
  };

  const getActionTitle = () => {
    switch (actionType) {
      case "delete":
        return "Delete Enrollment";
      case "archive":
        return "Archive Enrollment";
      case "reactivate":
        return "Reactivate Enrollment";
      default:
        return "Confirm Action";
    }
  };

  const getActionDescription = () => {
    if (!selectedEnrollment) return "";

    switch (actionType) {
      case "delete":
        return `Are you sure you want to permanently delete your enrollment in "${selectedEnrollment.program_details.name}"? This action cannot be undone and will remove all associated data.`;
      case "archive":
        return `Are you sure you want to archive your enrollment in "${selectedEnrollment.program_details.name}"? This will preserve your data but deactivate the enrollment. You can reactivate it later.`;
      case "reactivate":
        return `Are you sure you want to reactivate your enrollment in "${selectedEnrollment.program_details.name}"? This will make the enrollment active again.`;
      default:
        return "";
    }
  };

  const getActionButtonText = () => {
    if (isProcessing) {
      switch (actionType) {
        case "delete":
          return "Deleting...";
        case "archive":
          return "Archiving...";
        case "reactivate":
          return "Reactivating...";
        default:
          return "Processing...";
      }
    }

    switch (actionType) {
      case "delete":
        return "Delete";
      case "archive":
        return "Archive";
      case "reactivate":
        return "Reactivate";
      default:
        return "Confirm";
    }
  };

  const getActionButtonClass = () => {
    switch (actionType) {
      case "delete":
        return "bg-red-600 hover:bg-red-700 text-white";
      case "archive":
        return "bg-orange-600 hover:bg-orange-700 text-white";
      case "reactivate":
        return "bg-green-600 hover:bg-green-700 text-white";
      default:
        return "bg-gray-600 hover:bg-gray-700 text-white";
    }
  };

  const getStatusBadge = (enrollment: UserEnrollment) => {
    if (enrollment.status === "active" && enrollment.is_current_cycle_active) {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
          Active
        </span>
      );
    } else if (enrollment.status === "active") {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
          Active (Past Cycle)
        </span>
      );
    } else if (enrollment.status === "archived") {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-800">
          Archived
        </span>
      );
    } else {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
          {enrollment.status.charAt(0).toUpperCase() + enrollment.status.slice(1)}
        </span>
      );
    }
  };
  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-6 w-6 rounded-full" />
        </div>
        <div className="space-y-6">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="space-y-4">
              <Skeleton className="h-5 w-48" />
              <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (enrollments.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">My Credentials</h2>
            <p className="text-sm text-gray-600 mt-1">
              Set up your credentialing systems to start tracking your CPD activities
            </p>
          </div>
          <Users className="h-6 w-6 text-gray-400" />
        </div>
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Active Credentials Found
          </h3>
          <p className="text-gray-600 mb-4">
            You are not currently enrolled in any CPD program.
          </p>
          <Link
            href="/programs"
            className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
          >
            Set Up Credentials
          </Link>
        </div>
      </div>
    );
  }

  // Separate enrollments by status and cycle
  const activeEnrollments = enrollments.filter(
    (enrollment) => enrollment.status === "active" && enrollment.is_current_cycle_active
  );

  // Separate different types of inactive enrollments
  const archivedEnrollments = enrollments.filter(
    (enrollment) => enrollment.status === "archived"
  );

  const otherInactiveEnrollments = enrollments.filter(
    (enrollment) =>
      (enrollment.status !== "active" && enrollment.status !== "archived") ||
      (enrollment.status === "active" && !enrollment.is_current_cycle_active)
  );

  return (
    <div className="space-y-6">
      {/* Active Enrollments */}
      {activeEnrollments.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">My Credentials</h2>
              <p className="text-sm text-gray-600 mt-1">
                Track your progress in each active credentialing systems
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                {activeEnrollments.length} active
              </span>
              <Users className="h-6 w-6 text-gray-400" />
            </div>
          </div>
          <div className="space-y-6">
            {activeEnrollments.map((enrollment) => (
              <ProgramProgressCard
                key={enrollment.id}
                enrollment={enrollment}
                onArchive={(enrollment) => openActionDialog(enrollment, "archive")}
                onDelete={(enrollment) => openActionDialog(enrollment, "delete")}
              />
            ))}
          </div>
        </div>
      )}

      {/* Archived Enrollments */}
      {archivedEnrollments.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Archived Credentials</h2>
              <p className="text-sm text-gray-600 mt-1">
                These credentials are archived and can be reactivated or deleted to allow
                new enrollments
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                {archivedEnrollments.length} archived
              </span>
              <Archive className="h-6 w-6 text-gray-400" />
            </div>
          </div>
          <div className="space-y-4">
            {archivedEnrollments.map((enrollment) => (
              <div
                key={enrollment.id}
                className="border border-orange-200 rounded-lg p-4 hover:bg-orange-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">
                        {enrollment.program_details.name}
                      </h3>
                      {getStatusBadge(enrollment)}
                    </div>
                    <p className="text-sm text-gray-600">
                      Provider: {enrollment.program_details.provider}
                    </p>
                    <p className="text-sm text-gray-600">
                      Cycle:{" "}
                      {new Date(enrollment.cycle_start_date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}{" "}
                      -{" "}
                      {new Date(enrollment.cycle_end_date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                    <div className="flex gap-4 mt-2 text-xs text-gray-500">
                      {enrollment.accumulated_hours_display !== null && (
                        <span>Hours: {enrollment.accumulated_hours_display}</span>
                      )}
                      {enrollment.accumulated_points_display !== null && (
                        <span>Points: {enrollment.accumulated_points_display}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href="/programs"
                      className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800 hover:bg-gray-200 transition-colors"
                    >
                      View Program
                    </Link>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreVertical className="h-4 w-4" />
                          <span className="sr-only">Open menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => openActionDialog(enrollment, "reactivate")}
                          className="cursor-pointer"
                        >
                          <RotateCcw className="mr-2 h-4 w-4" />
                          Reactivate
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => openActionDialog(enrollment, "delete")}
                          className="cursor-pointer text-red-600 focus:text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Other Inactive Enrollments */}
      {otherInactiveEnrollments.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Previous Enrollments</h2>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                {otherInactiveEnrollments.length} previous
              </span>
              <BookOpen className="h-6 w-6 text-gray-400" />
            </div>
          </div>
          <div className="space-y-4">
            {otherInactiveEnrollments.map((enrollment) => (
              <div
                key={enrollment.id}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">
                        {enrollment.program_details.name}
                      </h3>
                      {getStatusBadge(enrollment)}
                    </div>
                    <p className="text-sm text-gray-600">
                      Provider: {enrollment.program_details.provider}
                    </p>
                    <p className="text-sm text-gray-600">
                      Cycle:{" "}
                      {new Date(enrollment.cycle_start_date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}{" "}
                      -{" "}
                      {new Date(enrollment.cycle_end_date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                    <div className="flex gap-4 mt-2 text-xs text-gray-500">
                      {enrollment.accumulated_hours_display !== null && (
                        <span>Hours: {enrollment.accumulated_hours_display}</span>
                      )}
                      {enrollment.accumulated_points_display !== null && (
                        <span>Points: {enrollment.accumulated_points_display}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href="/programs"
                      className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800 hover:bg-gray-200 transition-colors"
                    >
                      View Program
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={closeDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-gray-900">
              {getActionTitle()}
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-600">
              {getActionDescription()}
            </DialogDescription>
          </DialogHeader>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={closeDialog} disabled={isProcessing}>
              Cancel
            </Button>
            <Button
              onClick={handleAction}
              disabled={isProcessing}
              className={getActionButtonClass()}
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                  {getActionButtonText()}
                </>
              ) : (
                getActionButtonText()
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
