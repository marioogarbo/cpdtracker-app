"use client";

import React, { useState, useEffect } from "react";
import { UserEnrollment } from "@/lib/types";
import { getEnrollmentCpdLogEntries } from "@/lib/api/cpd-logentries";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { EditCycleDialog } from "@/components/enrollment-dialog";
import Link from "next/link";
import { Edit3, MoreVertical, Archive, Trash2 } from "lucide-react";

interface ProgramProgressCardProps {
  enrollment: UserEnrollment;
  onArchive: (enrollment: UserEnrollment) => void;
  onDelete: (enrollment: UserEnrollment) => void;
}

interface EnrollmentProgress {
  hours: number;
  points: number;
  entriesCount: number;
}

export default function ProgramProgressCard({
  enrollment,
  onArchive,
  onDelete,
}: ProgramProgressCardProps) {
  const [progress, setProgress] = useState<EnrollmentProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEditDialog, setShowEditDialog] = useState(false);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        setLoading(true);
        const response = await getEnrollmentCpdLogEntries(enrollment.id);

        if (response.status === "success" && response.data) {
          setProgress({
            hours: response.data.total_hours,
            points: response.data.total_cpd_points,
            entriesCount: response.data.logbook_entries.length,
          });
        }
      } catch (err) {
        console.error("Error fetching enrollment progress:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProgress();
  }, [enrollment.id]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };
  const getCycleDuration = () => {
    const startDate = new Date(enrollment.cycle_start_date);
    const endDate = new Date(enrollment.cycle_end_date);
    const totalDays = Math.ceil(
      (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    const today = new Date();
    const elapsedDays = Math.max(
      0,
      Math.ceil((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
    );
    const remainingDays = Math.max(0, totalDays - elapsedDays);

    return {
      total: totalDays,
      elapsed: elapsedDays,
      remaining: remainingDays,
      progress: Math.min(100, Math.round((elapsedDays / totalDays) * 100)),
    };
  };

  const getCPDProgress = () => {
    const methodology = enrollment.program_details.methodology;

    // Get progress based on program methodology
    if (methodology === "points_based" && enrollment.progress_summary?.points) {
      return {
        percentage: Math.round(enrollment.progress_summary.points.percentage),
        accumulated: enrollment.progress_summary.points.accumulated,
        required: enrollment.progress_summary.points.required,
        remaining: enrollment.progress_summary.points.remaining,
        unit: "points",
      };
    } else if (methodology === "hours_based" && enrollment.progress_summary?.hours) {
      return {
        percentage: Math.round(enrollment.progress_summary.hours.percentage),
        accumulated: enrollment.progress_summary.hours.accumulated,
        required: enrollment.progress_summary.hours.required,
        remaining: enrollment.progress_summary.hours.remaining,
        unit: "hours",
      };
    } else if (methodology === "hybrid") {
      // For hybrid, prioritize points if available, otherwise hours
      if (enrollment.progress_summary?.points) {
        return {
          percentage: Math.round(enrollment.progress_summary.points.percentage),
          accumulated: enrollment.progress_summary.points.accumulated,
          required: enrollment.progress_summary.points.required,
          remaining: enrollment.progress_summary.points.remaining,
          unit: "points",
        };
      } else if (enrollment.progress_summary?.hours) {
        return {
          percentage: Math.round(enrollment.progress_summary.hours.percentage),
          accumulated: enrollment.progress_summary.hours.accumulated,
          required: enrollment.progress_summary.hours.required,
          remaining: enrollment.progress_summary.hours.remaining,
          unit: "hours",
        };
      }
    }

    // Fallback to 0 progress
    return {
      percentage: 0,
      accumulated: 0,
      required:
        enrollment.program_details.required_points_display ||
        enrollment.program_details.required_hours_display ||
        0,
      remaining:
        enrollment.program_details.required_points_display ||
        enrollment.program_details.required_hours_display ||
        0,
      unit: methodology === "hours_based" ? "hours" : "points",
    };
  };

  const cycleDuration = getCycleDuration();
  const cpdProgress = getCPDProgress();

  const handleUpdateSuccess = () => {
    // Refresh the page to show updated enrollment data
    window.location.reload();
  };

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-1">
              {enrollment.program_details.name}
            </h3>
            <p className="text-sm text-gray-600">{enrollment.program_details.provider}</p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`px-2 py-1 text-xs font-medium rounded-full ${
                enrollment.status === "active" && enrollment.is_current_cycle_active
                  ? "bg-green-100 text-green-800"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              {enrollment.status === "active" && enrollment.is_current_cycle_active
                ? "Active"
                : "Inactive"}
            </span>
            <button
              onClick={() => setShowEditDialog(true)}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title="Edit cycle start date"
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                  title="Manage enrollment"
                >
                  <MoreVertical className="h-4 w-4" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => onArchive(enrollment)}
                  className="cursor-pointer"
                >
                  <Archive className="mr-2 h-4 w-4" />
                  Archive
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDelete(enrollment)}
                  className="cursor-pointer text-red-600 focus:text-red-600"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>{" "}
        {/* Cycle Dates */}
        <div className="mb-3">
          <p className="text-sm text-gray-600">
            Cycle: {formatDate(enrollment.cycle_start_date)} -{" "}
            {formatDate(enrollment.cycle_end_date)}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {cycleDuration.elapsed} days elapsed • {cycleDuration.remaining} days
            remaining
          </p>
        </div>
        {/* CPD Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">CPD Progress</span>
            <span className="text-sm font-bold text-gray-900">
              {cpdProgress.percentage}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                cpdProgress.percentage >= 100
                  ? "bg-gradient-to-r from-green-500 to-green-600"
                  : "bg-gradient-to-r from-red-500 to-red-600"
              }`}
              style={{ width: `${Math.min(cpdProgress.percentage, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>
              {cpdProgress.accumulated} {cpdProgress.unit} completed
            </span>
            <span>
              {cpdProgress.remaining <= 0
                ? `Goal exceeded by ${Math.abs(cpdProgress.remaining)} ${
                    cpdProgress.unit
                  }`
                : `${cpdProgress.remaining} ${cpdProgress.unit} remaining`}
            </span>
          </div>
        </div>
        {/* Progress Summary */}
        {loading ? (
          <div className="flex gap-4">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-20" />
          </div>
        ) : progress ? (
          <div className="flex items-center justify-between">
            <div className="flex gap-4 text-sm text-gray-600">
              <span>Hours: {progress.hours}</span>
              <span>Points: {progress.points}</span>
              <span>Activities: {progress.entriesCount}</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">No activities logged</span>
            <Link
              href={`/my-activities?enrollment=${enrollment.id}`}
              className="text-red-600 hover:text-red-700 text-sm font-medium"
            >
              Add Activities →
            </Link>
          </div>
        )}
      </div>

      {/* Edit Cycle Dialog */}
      <EditCycleDialog
        isOpen={showEditDialog}
        onClose={() => setShowEditDialog(false)}
        onUpdateSuccess={handleUpdateSuccess}
        enrollment={enrollment}
      />
    </>
  );
}
