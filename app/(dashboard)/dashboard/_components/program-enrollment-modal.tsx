"use client";

import React, { useState, useEffect } from "react";
import { Calendar, Clock, Target, Users, AlertCircle } from "lucide-react";
import { getAvailablePrograms } from "@/lib/api/programs";
import { enrollInProgram } from "@/lib/api/setup-credentials";
import { CredentialingProgram } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface ProgramEnrollmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEnrollmentSuccess: () => void;
}

export default function ProgramEnrollmentModal({
  isOpen,
  onClose,
  onEnrollmentSuccess,
}: ProgramEnrollmentModalProps) {
  const [programs, setPrograms] = useState<CredentialingProgram[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<string>("");
  const [cycleStartDate, setCycleStartDate] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get today's date in YYYY-MM-DD format for max date validation
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (isOpen) {
      fetchPrograms();
      // Set default start date to today
      setCycleStartDate(today);
    }
  }, [isOpen, today]);

  const fetchPrograms = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getAvailablePrograms();
      if (response.status === "success" && response.data) {
        setPrograms(response.data);
      } else {
        setError("Failed to load available programs");
      }
    } catch {
      setError("Error loading programs");
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!selectedProgram) {
      setError("Please select a program");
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
        program: selectedProgram,
      };

      // Only include cycle_start_date if it's provided and different from today
      if (cycleStartDate && cycleStartDate !== today) {
        payload.cycle_start_date = cycleStartDate;
      }

      const response = await enrollInProgram(payload);

      if (response.status === "success") {
        onEnrollmentSuccess();
        handleClose();
      } else {
        setError("Failed to enroll in program. Please try again.");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setEnrolling(false);
    }
  };

  const handleClose = () => {
    setSelectedProgram("");
    setCycleStartDate(today);
    setError(null);
    onClose();
  };

  const selectedProgramData = programs.find((p) => p.id === selectedProgram);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Enroll in Program</DialogTitle>
        </DialogHeader>

        <div className="py-4">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              <div>
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div>
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Program Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Program
                </label>
                <select
                  value={selectedProgram}
                  onChange={(e) => setSelectedProgram(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  disabled={enrolling}
                >
                  <option value="">Choose a program...</option>
                  {programs.map((program) => (
                    <option key={program.id} value={program.id}>
                      {program.name} - {program.provider}
                    </option>
                  ))}
                </select>
              </div>

              {/* Program Details */}
              {selectedProgramData && (
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <h3 className="font-semibold text-gray-900">
                    {selectedProgramData.name}
                  </h3>
                  {selectedProgramData.description && (
                    <p className="text-sm text-gray-600">
                      {selectedProgramData.description}
                    </p>
                  )}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">
                        {selectedProgramData.provider}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">
                        {selectedProgramData.renewal_frequency}
                      </span>
                    </div>
                    {selectedProgramData.required_hours_display && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">
                          {selectedProgramData.required_hours_display} hours
                        </span>
                      </div>
                    )}
                    {selectedProgramData.required_points_display && (
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">
                          {selectedProgramData.required_points_display} points
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Cycle Start Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cycle Start Date (Optional)
                </label>
                <input
                  type="date"
                  value={cycleStartDate}
                  onChange={(e) => setCycleStartDate(e.target.value)}
                  max={today}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  disabled={enrolling}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Leave as today&apos;s date or select a past date. Cannot be in the
                  future.
                </p>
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
          <button
            onClick={handleEnroll}
            disabled={enrolling || loading || !selectedProgram}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {enrolling ? "Enrolling..." : "Enroll"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
