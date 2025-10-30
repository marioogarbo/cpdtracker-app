"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import {
  createCpdLogEntry,
  getEnrollmentsWithCategories,
  previewActivityPoints,
} from "@/lib/api/cpd-logentries";
import { getCpdActivities } from "@/lib/api/cpd-activities";
import type {
  CreateCPDLogEntryPayload,
  ActivityPointsPreview,
  EnrollmentsWithCategoriesResponse,
} from "@/lib/types";
import type { CpdActivity } from "@/lib/types/cpd-activities";

// Import our step components
import { StepProgress } from "@/components/create-activity/step-progress";
import { ActivitySourceSelection } from "@/components/create-activity/activity-source-selection";
import { ManualActivityDetailsForm } from "@/components/create-activity/manual-activity-details-form";
import { CatalogActivityCustomizationForm } from "@/components/create-activity/catalog-activity-customization-form";
import { ProgramAssignmentFormEnhanced } from "@/components/create-activity/program-assignment-form-enhanced";

type ActivitySourceType = "catalog" | "manual";
type FormStep = 1 | 2 | 3;

export default function CreateActivityPage() {
  const router = useRouter();

  // Core state management
  const [currentStep, setCurrentStep] = useState<FormStep>(1);
  const [enrollmentsData, setEnrollmentsData] =
    useState<EnrollmentsWithCategoriesResponse | null>(null);
  const [catalogActivities, setCatalogActivities] = useState<CpdActivity[]>([]);

  // Activity source and selection
  const [activitySource, setActivitySource] =
    useState<ActivitySourceType | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<CpdActivity | null>(
    null
  );

  // Form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [provider, setProvider] = useState("");
  const [completedAt, setCompletedAt] = useState("");
  const [hoursSpent, setHoursSpent] = useState<number | string>("");
  const [notes, setNotes] = useState("");
  const [startDateTime, setStartDateTime] = useState("");
  const [endDateTime, setEndDateTime] = useState("");
  const [activityType, setActivityType] = useState("");
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);

  // Program and category selection - new approach with program_categories object
  const [selectedEnrollmentIds, setSelectedEnrollmentIds] = useState<string[]>(
    []
  );
  const [programCategories, setProgramCategories] = useState<{
    [enrollmentId: string]: string;
  }>({});

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingWorkflow, setIsLoadingWorkflow] = useState(true);
  const [isLoadingActivities, setIsLoadingActivities] = useState(false);
  const [pointsPreview, setPointsPreview] =
    useState<ActivityPointsPreview | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load catalog activities when needed
  const loadCatalogActivities = useCallback(async () => {
    setIsLoadingActivities(true);
    try {
      const { status, data } = await getCpdActivities();
      if (status === "success" && data) {
        setCatalogActivities(data);
      } else {
        toast.error("Failed to load CPD activities.");
      }
    } catch (error) {
      console.error("Activities loading error:", error);
      toast.error("An error occurred while loading activities.");
    } finally {
      setIsLoadingActivities(false);
    }
  }, []);

  // Load enrollments with categories on component mount
  useEffect(() => {
    async function loadEnrollmentsData() {
      setIsLoadingWorkflow(true);
      try {
        const { status, data } = await getEnrollmentsWithCategories();
        if (status === "success" && data) {
          setEnrollmentsData(data);
        } else {
          toast.error("Failed to load enrollments data.");
        }
      } catch (error) {
        console.error("Enrollments data error:", error);
        toast.error("An error occurred while loading the form.");
      } finally {
        setIsLoadingWorkflow(false);
      }
    }
    loadEnrollmentsData();
    // Load catalog activities on component mount for step 1
    loadCatalogActivities();
  }, [loadCatalogActivities]);

  // Handle activity source selection
  const handleActivitySourceSelect = (source: ActivitySourceType) => {
    setActivitySource(source);
    setCurrentStep(2);
  };
  // Handle catalog activity selection
  const handleActivitySelect = (activity: CpdActivity) => {
    setSelectedActivity(activity);
    setTitle(activity.title);
    setDescription(activity.description || "");
    setProvider(activity.provider || "");
    setActivityType(activity.activity_type);
    // Handle datetime fields properly - only set if they have actual values and are valid
    const activityStartDateTime =
      activity.start_datetime && activity.start_datetime.trim()
        ? activity.start_datetime
        : "";
    const activityEndDateTime =
      activity.end_datetime && activity.end_datetime.trim()
        ? activity.end_datetime
        : "";

    // Validate that end time is after start time for catalog activities
    let validStartDateTime = activityStartDateTime;
    let validEndDateTime = activityEndDateTime;

    if (activityStartDateTime && activityEndDateTime) {
      const startDate = new Date(activityStartDateTime);
      const endDate = new Date(activityEndDateTime);

      if (endDate <= startDate) {
        console.warn(
          "Invalid datetime pair in catalog activity - end time is before or equal to start time. Clearing datetime fields."
        );
        validStartDateTime = "";
        validEndDateTime = "";
      }
    }

    setStartDateTime(validStartDateTime);
    setEndDateTime(validEndDateTime);

    // Prefill completedAt with end date (if available), else blank
    if (validEndDateTime) {
      setCompletedAt(new Date(validEndDateTime).toISOString().split("T")[0]);
    } else {
      setCompletedAt("");
    }

    setActivitySource("catalog");
    setCurrentStep(2); // Go to completion details step
  };

  // Navigation functions
  const goToStepOne = () => {
    setCurrentStep(1);
    setActivitySource(null);
    resetForm();
  };

  // Reset form when changing activity source
  const resetForm = () => {
    setTitle("");
    setDescription("");
    setActivityType("");
    setProvider("");
    setCompletedAt("");
    setHoursSpent("");
    setNotes("");
    setEvidenceFile(null);
    setStartDateTime("");
    setEndDateTime("");
    setSelectedActivity(null);
    setPointsPreview(null);
    setSelectedEnrollmentIds([]);
    setProgramCategories({});
    setErrors({});
  };

  // Points preview function
  const previewPoints = useCallback(async () => {
    if (
      selectedEnrollmentIds.length === 0 ||
      !hoursSpent ||
      Object.keys(programCategories).length === 0
    )
      return;

    // Only preview if we have categories for all selected enrollments
    const allEnrollmentsHaveCategories = selectedEnrollmentIds.every(
      (id) => programCategories[id]
    );
    if (!allEnrollmentsHaveCategories) return;

    try {
      const { status, data } = await previewActivityPoints({
        program_enrollment_ids: selectedEnrollmentIds,
        hours_spent: Number(hoursSpent),
        program_categories: programCategories,
        activity_id: selectedActivity?.id,
      });

      if (status === "success" && data) {
        setPointsPreview(data);
      }
    } catch (error) {
      console.error("Points preview error:", error);
    }
  }, [selectedEnrollmentIds, hoursSpent, programCategories, selectedActivity]);

  // Auto-preview points when key fields change
  useEffect(() => {
    if (
      selectedEnrollmentIds.length > 0 &&
      hoursSpent &&
      Object.keys(programCategories).length > 0
    ) {
      previewPoints();
    } else {
      setPointsPreview(null);
    }
  }, [selectedEnrollmentIds, hoursSpent, programCategories, previewPoints]);
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // For catalog activities, use selectedActivity data; for manual entries, use form data
    const effectiveTitle = selectedActivity?.title || title;
    const effectiveActivityType =
      selectedActivity?.activity_type || activityType; // Debug logging
    console.log("Validation check:", {
      isFromCatalog: !!selectedActivity,
      selectedActivityTitle: selectedActivity?.title,
      formTitle: title,
      effectiveTitle,
      selectedActivityType: selectedActivity?.activity_type,
      formActivityType: activityType,
      effectiveActivityType,
      completedAt,
      hoursSpent,
      selectedEnrollmentIds: selectedEnrollmentIds.length,
      programCategoriesCount: Object.keys(programCategories).length,
      startDateTime,
      endDateTime,
      activityStartDateTime: selectedActivity?.start_datetime,
      activityEndDateTime: selectedActivity?.end_datetime,
    });

    if (!effectiveTitle?.trim()) newErrors.title = "Title is required";
    if (selectedEnrollmentIds.length === 0)
      newErrors.enrollments = "Select at least one program";
    if (!effectiveActivityType)
      newErrors.activityType = "Activity type is required";
    if (!completedAt) newErrors.completedAt = "Completion date is required";
    if (!hoursSpent || Number(hoursSpent) <= 0)
      newErrors.hoursSpent = "Valid hours spent required";

    // Validate that categories are selected for each enrollment
    for (const enrollmentId of selectedEnrollmentIds) {
      if (!programCategories[enrollmentId]) {
        newErrors.categories = "Please select a category for each program";
        break;
      }
    }

    // Date validation - for catalog activities, allow completion dates within the activity period
    if (completedAt) {
      if (selectedActivity) {
        // For catalog activities, validate against activity dates, not today's date
        // This allows pre-completion of future activities
        if (selectedActivity.start_datetime) {
          const activityStartString = new Date(selectedActivity.start_datetime)
            .toISOString()
            .split("T")[0];
          if (completedAt < activityStartString) {
            newErrors.completedAt = `Completion date cannot be before the activity start date (${new Date(
              selectedActivity.start_datetime
            ).toLocaleDateString()})`;
          }
        }

        if (selectedActivity.end_datetime && !newErrors.completedAt) {
          const activityEndString = new Date(selectedActivity.end_datetime)
            .toISOString()
            .split("T")[0];
          if (completedAt > activityEndString) {
            newErrors.completedAt = `Completion date cannot be after the activity end date (${new Date(
              selectedActivity.end_datetime
            ).toLocaleDateString()})`;
          }
        }
      } else {
        // For manual activities, don't allow future completion dates
        const todayString = new Date().toISOString().split("T")[0];
        if (completedAt > todayString) {
          newErrors.completedAt = "Completion date cannot be in the future";
        }
      }
    } // DateTime validation - only validate for manual activities where user enters these fields
    // For catalog activities, these fields come from the catalog and don't need validation
    if (
      !selectedActivity &&
      startDateTime &&
      endDateTime &&
      startDateTime.trim() &&
      endDateTime.trim()
    ) {
      const startDate = new Date(startDateTime);
      const endDate = new Date(endDateTime);

      // Only validate if both dates are valid
      if (
        !isNaN(startDate.getTime()) &&
        !isNaN(endDate.getTime()) &&
        endDate <= startDate
      ) {
        newErrors.endDateTime = "End time must be after start time";
      }
    }

    console.log("Validation errors:", newErrors);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleEnrollmentChange = (enrollmentId: string, checked: boolean) => {
    if (checked) {
      setSelectedEnrollmentIds([...selectedEnrollmentIds, enrollmentId]);
    } else {
      setSelectedEnrollmentIds(
        selectedEnrollmentIds.filter((id) => id !== enrollmentId)
      );
      // Remove category selection for this enrollment
      const newCategories = { ...programCategories };
      delete newCategories[enrollmentId];
      setProgramCategories(newCategories);
    }
  };

  const handleCategoryChange = (enrollmentId: string, category: string) => {
    setProgramCategories({
      ...programCategories,
      [enrollmentId]: category,
    });
  };
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Debug: Log current form state
    console.log("Form validation debug:", {
      selectedActivity: selectedActivity?.title,
      title,
      activityType,
      selectedActivity_activityType: selectedActivity?.activity_type,
      completedAt,
      hoursSpent,
      selectedEnrollmentIds,
      programCategories,
    });

    if (!validateForm()) {
      console.error("Form validation failed with errors:", errors);
      toast.error("Please correct the form errors before submitting.");
      return;
    }
    setIsLoading(true); // For catalog activities, use selectedActivity data; for manual entries, use form data
    const effectiveTitle = selectedActivity?.title || title;
    const effectiveActivityType =
      selectedActivity?.activity_type || activityType;
    const effectiveDescription = selectedActivity?.description || description;
    const effectiveProvider = selectedActivity?.provider || provider;

    // Prepare base payload
    const payload: CreateCPDLogEntryPayload = {
      program_enrollment_ids: selectedEnrollmentIds,
      program_categories: programCategories,
      title: effectiveTitle,
      description: effectiveDescription || undefined,
      activity_type: effectiveActivityType,
      provider: effectiveProvider || undefined,
      completed_at: completedAt,
      hours_spent: Number(hoursSpent),
      notes: notes || undefined,
      cpd_activity: selectedActivity?.id || undefined,
    }; // Only include start/end datetime if they are meaningful and valid
    // For catalog activities, these are typically not used unless the user specifically sets them
    let includeStartDateTime = startDateTime && startDateTime.trim() !== "";
    let includeEndDateTime = endDateTime && endDateTime.trim() !== "";

    // Validate datetime pair before including in payload
    if (includeStartDateTime && includeEndDateTime) {
      const startDate = new Date(startDateTime);
      const endDate = new Date(endDateTime);

      if (endDate <= startDate) {
        console.warn(
          "Invalid datetime pair detected - end time is before or equal to start time. Excluding from payload."
        );
        includeStartDateTime = false;
        includeEndDateTime = false;
      }
    }

    if (includeStartDateTime) {
      payload.start_datetime = startDateTime;
    }
    if (includeEndDateTime) {
      payload.end_datetime = endDateTime;
    }

    console.log("Final payload:", payload);

    const result = await createCpdLogEntry(payload);

    if (result.status === "success") {
      toast.success(
        `CPD activity logged successfully! ${
          activitySource === "catalog" ? "Catalog activity" : "Manual entry"
        } has been recorded.`
      );
      router.push("/my-activities");
    } else {
      console.error("Log creation error:", result.errorDetails);
      let errorMessage = "Failed to log CPD activity.";

      if (
        result.errorDetails &&
        typeof result.errorDetails === "object" &&
        "response" in result.errorDetails
      ) {
        const axiosError = result.errorDetails as {
          response?: { data?: unknown };
        };
        const errorData = axiosError.response?.data;

        if (errorData && typeof errorData === "object") {
          const messages = Object.values(errorData)
            .flat()
            .map((err) => String(err));
          if (messages.length > 0) {
            errorMessage = messages.join("; ");
          }
        }
      }
      toast.error(errorMessage);
    }
    setIsLoading(false);
  };

  if (isLoadingWorkflow) {
    return (
      <div className="container mx-auto py-10">
        <Card className="max-w-4xl mx-auto">
          <CardContent className="flex justify-center items-center py-12">
            <div className="text-center">
              <div className="animate-spin w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading form data...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!enrollmentsData || enrollmentsData.enrollments.length === 0) {
    return (
      <div className="container mx-auto py-10">
        <Card className="max-w-4xl mx-auto">
          <CardContent className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              No Active Enrollments
            </h3>
            <p className="text-muted-foreground mb-4">
              You need to be enrolled in at least one CPD program to log
              activities.
            </p>
            <Button
              onClick={() => router.push("/programs")}
              className="bg-red-600 hover:bg-red-700"
            >
              Set Up Credentials
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Step Progress Indicator */}
        <StepProgress
          currentStep={currentStep}
          activitySource={activitySource}
          onStartOver={goToStepOne}
        />

        {/* Step 1: Activity Source Selection */}
        {currentStep === 1 && (
          <ActivitySourceSelection
            onSourceSelect={handleActivitySourceSelect}
            onActivitySelect={handleActivitySelect}
            catalogActivities={catalogActivities}
            isLoadingActivities={isLoadingActivities}
          />
        )}

        {/* Step 2: Activity Details (Manual Entry) */}
        {currentStep === 2 && activitySource === "manual" && (
          <ManualActivityDetailsForm
            title={title}
            setTitle={setTitle}
            description={description}
            setDescription={setDescription}
            category={activityType}
            setCategory={setActivityType}
            provider={provider}
            setProvider={setProvider}
            completedAt={completedAt}
            setCompletedAt={setCompletedAt}
            hoursSpent={hoursSpent}
            setHoursSpent={setHoursSpent}
            startDateTime={startDateTime}
            setStartDateTime={setStartDateTime}
            endDateTime={endDateTime}
            setEndDateTime={setEndDateTime}
            notes={notes}
            setNotes={setNotes}
            evidenceFile={evidenceFile}
            setEvidenceFile={setEvidenceFile}
            errors={errors}
            onBack={goToStepOne}
            onSubmit={(e) => {
              e.preventDefault();
              if (title && activityType && completedAt && hoursSpent) {
                // Validate we have enrollments data before proceeding
                if (enrollmentsData && enrollmentsData.enrollments.length > 0) {
                  setCurrentStep(3);
                } else {
                  toast.error(
                    "No active enrollments found. Please enroll in a program first."
                  );
                }
              } else {
                toast.error("Please fill in all required fields");
              }
            }}
          />
        )}

        {/* Step 2: Activity Customization (Catalog Entry) */}
        {currentStep === 2 &&
          activitySource === "catalog" &&
          selectedActivity && (
            <CatalogActivityCustomizationForm
              selectedActivity={selectedActivity}
              completedAt={completedAt}
              setCompletedAt={setCompletedAt}
              hoursSpent={hoursSpent}
              setHoursSpent={setHoursSpent}
              notes={notes}
              setNotes={setNotes}
              evidenceFile={evidenceFile}
              setEvidenceFile={setEvidenceFile}
              errors={errors}
              onBack={goToStepOne}
              onChangeActivity={() => {
                setSelectedActivity(null);
                setActivitySource(null);
                setCurrentStep(1);
              }}
              // Pass min/max for date input
              minDate={
                selectedActivity.start_datetime
                  ? new Date(selectedActivity.start_datetime)
                      .toISOString()
                      .split("T")[0]
                  : undefined
              }
              maxDate={
                selectedActivity.end_datetime
                  ? new Date(selectedActivity.end_datetime)
                      .toISOString()
                      .split("T")[0]
                  : undefined
              }
              onSubmit={(e) => {
                e.preventDefault();
                setErrors({}); // Clear previous errors

                const validationErrors: Record<string, string> = {};

                // Validate required fields
                if (!completedAt) {
                  validationErrors.completedAt = "Completion date is required";
                }
                if (!hoursSpent) {
                  validationErrors.hoursSpent = "Hours spent is required";
                }

                // Validate completion date against activity dates
                if (completedAt && selectedActivity) {
                  // For catalog activities, validate against activity dates, not today's date
                  // Check if completion date is before activity start date
                  if (selectedActivity.start_datetime) {
                    const activityStartString = new Date(
                      selectedActivity.start_datetime
                    )
                      .toISOString()
                      .split("T")[0];
                    if (completedAt < activityStartString) {
                      validationErrors.completedAt = `Completion date cannot be before the activity start date (${new Date(
                        selectedActivity.start_datetime
                      ).toLocaleDateString()})`;
                    }
                  }

                  // Check if completion date is after activity end date
                  if (
                    selectedActivity.end_datetime &&
                    !validationErrors.completedAt
                  ) {
                    const activityEndString = new Date(
                      selectedActivity.end_datetime
                    )
                      .toISOString()
                      .split("T")[0];
                    if (completedAt > activityEndString) {
                      validationErrors.completedAt = `Completion date cannot be after the activity end date (${new Date(
                        selectedActivity.end_datetime
                      ).toLocaleDateString()})`;
                    }
                  }
                } else if (completedAt && !selectedActivity) {
                  // For manual activities, don't allow future completion dates
                  const todayString = new Date().toISOString().split("T")[0];
                  if (completedAt > todayString) {
                    validationErrors.completedAt =
                      "Completion date cannot be in the future";
                  }
                }

                // If there are validation errors, show them
                if (Object.keys(validationErrors).length > 0) {
                  setErrors(validationErrors);
                  return;
                }

                // Proceed if validation passes
                if (completedAt && hoursSpent) {
                  // Validate we have enrollments data before proceeding
                  if (
                    enrollmentsData &&
                    enrollmentsData.enrollments.length > 0
                  ) {
                    setCurrentStep(3);
                  } else {
                    toast.error(
                      "No active enrollments found. Please enroll in a program first."
                    );
                  }
                } else {
                  toast.error("Please fill in completion date and hours spent");
                }
              }}
            />
          )}

        {/* Step 3: Program Assignment and Final Review */}
        {currentStep === 3 && enrollmentsData && (
          <ProgramAssignmentFormEnhanced
            selectedActivity={selectedActivity}
            title={title}
            description={description}
            provider={provider}
            category={activityType}
            hoursSpent={hoursSpent}
            enrollmentsData={enrollmentsData}
            selectedEnrollmentIds={selectedEnrollmentIds}
            programCategories={programCategories}
            onEnrollmentChange={handleEnrollmentChange}
            onCategoryChange={handleCategoryChange}
            pointsPreview={pointsPreview}
            errors={errors}
            isLoading={isLoading}
            onBack={() => setCurrentStep(2)}
            onEditDetails={() => setCurrentStep(2)}
            onChangeActivity={() => {
              setCurrentStep(1);
              setSelectedActivity(null);
              setActivitySource(null);
            }}
            onChangeSource={goToStepOne}
            onSubmit={handleSubmit}
          />
        )}

        {/* Debug: Show validation errors when present */}
        {Object.keys(errors).length > 0 && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="p-4">
              <h3 className="font-semibold text-red-800 mb-2">
                Validation Errors:
              </h3>
              <ul className="text-sm text-red-700 space-y-1">
                {Object.entries(errors).map(([field, error]) => (
                  <li key={field}>
                    <strong>{field}:</strong> {error}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
