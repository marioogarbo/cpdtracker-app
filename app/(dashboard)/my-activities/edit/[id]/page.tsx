"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, Info, Calculator } from "lucide-react";
import { ACTIVITY_TYPE_OPTIONS } from "@/lib/constants/activity-types";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { EditProgramAssignment } from "./_components/edit-program-assignment";
import {
  getCpdLogEntryById,
  getEnrollmentsWithCategories,
  previewActivityPoints,
  updateCpdLogEntry,
} from "@/lib/api/cpd-logentries";
import type { ActivityPointsPreview } from "@/lib/types";

// Step Progress Component
function StepProgress({ currentStep }: { currentStep: 1 | 2 }) {
  const steps = [
    {
      number: 1,
      title: "Edit Activity Details",
      description: "Update activity information",
    },
    { number: 2, title: "Assign Credentials", description: "Link to your credentials" },
  ];

  return (
    <div className="mb-8">
      <div className="flex items-center justify-center">
        <div className="flex items-center space-x-8">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors ${
                    currentStep === step.number
                      ? "bg-red-600 border-red-600 text-white"
                      : currentStep > step.number
                      ? "bg-green-600 border-green-600 text-white"
                      : "border-gray-300 text-gray-500"
                  }`}
                >
                  {currentStep > step.number ? (
                    <span className="text-white text-sm">✓</span>
                  ) : (
                    step.number
                  )}
                </div>
                <div className="mt-2 text-center">
                  <p
                    className={`text-sm font-medium ${
                      currentStep >= step.number ? "text-gray-900" : "text-gray-500"
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="text-xs text-gray-500">{step.description}</p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-16 h-0.5 mx-4 transition-colors ${
                    currentStep > step.number ? "bg-green-600" : "bg-gray-300"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

type FormStep = 1 | 2;

export default function EditActivityPage() {
  const params = useParams();
  const router = useRouter();
  const logEntryId = params.id as string;

  // Step management
  const [currentStep, setCurrentStep] = useState<FormStep>(1);

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [activityType, setActivityType] = useState("");
  const [provider, setProvider] = useState("");
  const [completedAt, setCompletedAt] = useState("");
  const [hoursSpent, setHoursSpent] = useState<number | string>("");
  const [startDateTime, setStartDateTime] = useState("");
  const [endDateTime, setEndDateTime] = useState("");
  const [notes, setNotes] = useState("");

  // Program assignment state (for step 2)
  const [selectedEnrollmentIds, setSelectedEnrollmentIds] = useState<string[]>([]);
  const [programCategories, setProgramCategories] = useState<{
    [enrollmentId: string]: string;
  }>({});
  const [enrollments, setEnrollments] = useState<
    {
      enrollment_id: string;
      program_id: string;
      program_name: string;
      program_provider: string;
      methodology: string;
      cycle_start_date: string;
      cycle_end_date: string;
      is_active: boolean;
      accumulated_hours: number;
      accumulated_points: number;
      categories: {
        id: string;
        category_code: string;
        category_name: string;
        category_description: string;
        points_per_hour: number;
        sort_order: number;
      }[];
    }[]
  >([]);

  // UI state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [pointsPreview, setPointsPreview] = useState<ActivityPointsPreview | null>(null);

  // Load activity data and enrollments
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        // Load activity data
        const activityResult = await getCpdLogEntryById(logEntryId);
        console.log("Activity API result:", activityResult);

        // Load enrollment data
        const enrollmentResult = await getEnrollmentsWithCategories();

        if (activityResult.status === "success" && activityResult.data) {
          const activity = activityResult.data;
          console.log("Activity data structure:", activity);
          console.log("Activity enrollment_details:", activity.enrollment_details);

          // Populate form fields with real data
          setTitle(activity.activity_details?.title || "");
          setDescription(activity.activity_details?.description || "");
          setActivityType(activity.activity_details?.activity_type || "");
          setProvider(activity.activity_details?.provider || "");
          setCompletedAt(
            activity.completed_at
              ? new Date(activity.completed_at).toISOString().split("T")[0]
              : ""
          );
          setHoursSpent(activity.hours_spent || "");
          setStartDateTime(
            activity.start_datetime
              ? new Date(activity.start_datetime).toISOString().slice(0, 16)
              : ""
          );
          setEndDateTime(
            activity.end_datetime
              ? new Date(activity.end_datetime).toISOString().slice(0, 16)
              : ""
          );
          setNotes(activity.notes || "");

          // Populate program assignments from activity data
          const enrollmentIds =
            activity.enrollment_details?.map(
              (detail: { enrollment_id: string }) => detail.enrollment_id
            ) || [];
          const categories =
            activity.enrollment_details?.reduce(
              (
                acc: { [enrollmentId: string]: string },
                detail: {
                  enrollment_id: string;
                  applied_criteria?: {
                    category_name: string;
                    points_per_hour: number;
                  } | null;
                  program_category_code?: string;
                }
              ) => {
                // The backend stores the category ID in the applied_criteria relationship
                // We need to find the category ID that matches this enrollment
                // For now, we'll use the program_category_code as a fallback
                if (detail.applied_criteria) {
                  // We need to find the actual category ID from the enrollments data
                  // This will be populated when we load the enrollments
                  acc[detail.enrollment_id] = detail.program_category_code || "";
                }
                return acc;
              },
              {} as { [enrollmentId: string]: string }
            ) || {};

          setSelectedEnrollmentIds(enrollmentIds);
          setProgramCategories(categories);

          // Debug: Log the selected enrollments and categories
          console.log("Selected enrollment IDs:", enrollmentIds);
          console.log("Program categories:", categories);

          // If no programs are assigned yet, we'll let the user select them in step 2
          if (enrollmentIds.length === 0) {
            console.log(
              "No programs assigned to this activity yet - user will select in step 2"
            );
          }
        }

        // Set enrollment data
        if (enrollmentResult.status === "success" && enrollmentResult.data) {
          console.log("Enrollment data received:", enrollmentResult.data);
          const enrollmentData = enrollmentResult.data.enrollments || [];
          setEnrollments(enrollmentData);

          // Now that we have both activity and enrollment data, we can properly map categories
          if (activityResult.status === "success" && activityResult.data) {
            const activity = activityResult.data;

            // Map the categories properly by finding the category ID that matches the applied criteria
            const updatedCategories = { ...programCategories };

            activity.enrollment_details?.forEach(
              (detail: {
                enrollment_id: string;
                applied_criteria?: {
                  category_name: string;
                  points_per_hour: number;
                } | null;
                program_category_code?: string;
              }) => {
                if (detail.applied_criteria) {
                  // Find the enrollment that matches this detail
                  const enrollment = enrollmentData.find(
                    (e: {
                      enrollment_id: string;
                      categories: Array<{
                        id: string;
                        category_name: string;
                        category_code: string;
                      }>;
                    }) => e.enrollment_id === detail.enrollment_id
                  );
                  if (enrollment) {
                    // Find the category that matches the applied criteria
                    const matchingCategory = enrollment.categories.find(
                      (cat: {
                        id: string;
                        category_name: string;
                        category_code: string;
                      }) =>
                        cat.category_name === detail.applied_criteria?.category_name ||
                        cat.category_code === detail.program_category_code
                    );
                    if (matchingCategory) {
                      updatedCategories[detail.enrollment_id] = matchingCategory.id;
                    }
                  }
                }
              }
            );

            setProgramCategories(updatedCategories);
            console.log("Updated program categories:", updatedCategories);
          }
        } else {
          console.log("No enrollment data received, using fallback");
          // Fallback enrollment data if API fails
          setEnrollments([
            {
              enrollment_id: "enrollment1",
              program_id: "program1",
              program_name: "Fire Safety Professional",
              program_provider: "Fire Protection Accreditation Scheme (FPAS)",
              methodology: "Points-based",
              cycle_start_date: "2024-01-01",
              cycle_end_date: "2024-12-31",
              is_active: true,
              accumulated_hours: 45,
              accumulated_points: 67.5,
              categories: [
                {
                  id: "rule_abc123",
                  category_code: "FS",
                  category_name: "Fire Safety",
                  category_description:
                    "Activities related to fire safety principles and practices",
                  points_per_hour: 1.5,
                  sort_order: 1,
                },
                {
                  id: "rule_def456",
                  category_code: "CPD",
                  category_name: "Continuing Professional Development",
                  category_description: "General professional development activities",
                  points_per_hour: 1.0,
                  sort_order: 2,
                },
              ],
            },
            {
              enrollment_id: "enrollment2",
              program_id: "program2",
              program_name: "Building Safety Manager",
              program_provider: "Building Safety Institute",
              methodology: "Hours-based",
              cycle_start_date: "2024-01-01",
              cycle_end_date: "2024-12-31",
              is_active: true,
              accumulated_hours: 32,
              accumulated_points: 32,
              categories: [
                {
                  id: "rule_ghi789",
                  category_code: "BS",
                  category_name: "Building Safety",
                  category_description:
                    "Activities related to building safety management",
                  points_per_hour: 1.0,
                  sort_order: 1,
                },
                {
                  id: "rule_jkl012",
                  category_code: "LEG",
                  category_name: "Legal & Regulatory",
                  category_description: "Legal and regulatory compliance activities",
                  points_per_hour: 1.2,
                  sort_order: 2,
                },
              ],
            },
          ]);
        }
      } catch (error) {
        console.error("Error loading data:", error);
        // Fallback to placeholder data for activity
        setTitle("Advanced Web Development Course");
        setDescription(
          "Comprehensive course covering modern web technologies including React, Node.js, and cloud deployment."
        );
        setActivityType("course");
        setProvider("Tech Academy");
        setCompletedAt("2024-01-15");
        setHoursSpent(15);
        setStartDateTime("2024-01-10T09:00");
        setEndDateTime("2024-01-10T17:00");
        setNotes(
          "Excellent course with hands-on projects. Learned advanced React patterns and deployment strategies."
        );

        setSelectedEnrollmentIds(["enrollment1", "enrollment2"]);
        setProgramCategories({
          enrollment1: "rule_abc123",
          enrollment2: "rule_def456",
        });
      } finally {
        setLoading(false);
      }
    };

    if (logEntryId) {
      loadData();
    }
  }, [logEntryId]);

  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title?.trim()) newErrors.title = "Title is required";
    if (!activityType) newErrors.activityType = "Activity type is required";
    if (!completedAt) newErrors.completedAt = "Completion date is required";
    if (!hoursSpent || Number(hoursSpent) <= 0)
      newErrors.hoursSpent = "Valid hours spent required";

    // Validate completion date - cannot be in the future
    if (completedAt) {
      const todayString = new Date().toISOString().split("T")[0];
      if (completedAt > todayString) {
        newErrors.completedAt = "Completion date cannot be in the future";
      }
    }

    // Validate datetime consistency
    if (startDateTime && endDateTime) {
      const startDate = new Date(startDateTime);
      const endDate = new Date(endDateTime);
      if (endDate <= startDate) {
        newErrors.endDateTime = "End time must be after start time";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateStep1()) {
      setCurrentStep(2);
    }
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const updateData = {
        title,
        description,
        activity_type: activityType,
        provider,
        completed_at: completedAt,
        hours_spent: Number(hoursSpent),
        start_datetime: startDateTime || undefined,
        end_datetime: endDateTime || undefined,
        notes,
        program_enrollment_ids: selectedEnrollmentIds,
        program_categories: programCategories,
      };

      console.log("Updating activity with data:", updateData);

      const result = await updateCpdLogEntry(logEntryId, updateData);

      if (result.status === "success") {
        console.log("Activity updated successfully");
        // Redirect back to activities list
        router.push("/my-activities");
      } else {
        console.error("Failed to update activity:", result.errorDetails);
        // TODO: Show error message to user
      }
    } catch (error) {
      console.error("Error updating activity:", error);
      // TODO: Show error message to user
    }
  };

  const handleEnrollmentChange = (enrollmentId: string, checked: boolean) => {
    if (checked) {
      setSelectedEnrollmentIds((prev) => [...prev, enrollmentId]);
    } else {
      setSelectedEnrollmentIds((prev) => prev.filter((id) => id !== enrollmentId));
      // Remove category when enrollment is unchecked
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
      });

      if (status === "success" && data) {
        setPointsPreview(data);
      }
    } catch (error) {
      console.error("Points preview error:", error);
    }
  }, [selectedEnrollmentIds, hoursSpent, programCategories]);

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

  return (
    <div className="container mx-auto py-10">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Step Progress */}
        <StepProgress currentStep={currentStep} />

        <TooltipProvider>
          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="animate-spin w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-gray-600">Loading activity details...</p>
              </div>
            </div>
          )}

          {/* Step 1: Activity Details */}
          {!loading && currentStep === 1 && (
            <form onSubmit={handleStep1Submit} className="space-y-6">
              {/* Activity Details Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Activity Details</CardTitle>
                  <CardDescription>
                    Update the basic information about your CPD activity
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="block">
                        Activity Title <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Fire Safety Training"
                        required
                        className={errors.title ? "border-red-500" : ""}
                      />
                      {errors.title && (
                        <p className="text-sm text-red-500">{errors.title}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="activityType" className="block">
                        Activity Type <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={activityType}
                        onValueChange={setActivityType}
                        required
                      >
                        <SelectTrigger
                          className={errors.activityType ? "border-red-500" : ""}
                        >
                          <SelectValue placeholder="Select activity type" />
                        </SelectTrigger>
                        <SelectContent>
                          {ACTIVITY_TYPE_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.activityType && (
                        <p className="text-sm text-red-500">{errors.activityType}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Provide a brief overview of the activity"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="provider">Provider</Label>
                    <Input
                      id="provider"
                      value={provider}
                      onChange={(e) => setProvider(e.target.value)}
                      placeholder="e.g., Fire Protection Accreditation Scheme (FPAS)"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="startDateTime" className="font-medium">
                          Start Date & Time
                          <span className="text-sm font-normal text-muted-foreground">
                            {" "}
                            (Optional)
                          </span>
                        </Label>
                        <Tooltip>
                          <TooltipTrigger type="button">
                            <Info className="w-4 h-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>The official start time of the event, if applicable.</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id="startDateTime"
                        type="datetime-local"
                        value={startDateTime}
                        onChange={(e) => setStartDateTime(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="endDateTime" className="font-medium">
                          End Date & Time
                          <span className="text-sm font-normal text-muted-foreground">
                            {" "}
                            (Optional)
                          </span>
                        </Label>
                        <Tooltip>
                          <TooltipTrigger type="button">
                            <Info className="w-4 h-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>The official end time of the event, if applicable.</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id="endDateTime"
                        type="datetime-local"
                        value={endDateTime}
                        onChange={(e) => setEndDateTime(e.target.value)}
                        className={errors.endDateTime ? "border-red-500" : ""}
                      />
                      {errors.endDateTime && (
                        <p className="text-sm text-red-500">{errors.endDateTime}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
              {/* Completion Details Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Completion Details
                  </CardTitle>
                  <CardDescription>
                    Update when and how you completed this activity
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="completedAt" className="block font-medium">
                          Date Completed <span className="text-red-500">*</span>
                        </Label>
                        <Tooltip>
                          <TooltipTrigger type="button">
                            <Info className="w-4 h-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>The date you finished the activity.</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id="completedAt"
                        type="date"
                        value={completedAt}
                        required
                        max={new Date().toISOString().split("T")[0]}
                        onChange={(e) => setCompletedAt(e.target.value)}
                        className={errors.completedAt ? "border-red-500" : ""}
                      />
                      {errors.completedAt && (
                        <p className="text-sm text-red-500">{errors.completedAt}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="hoursSpent" className="block font-medium">
                          Hours Spent <span className="text-red-500">*</span>
                        </Label>
                        <Tooltip>
                          <TooltipTrigger type="button">
                            <Info className="w-4 h-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Total hours you dedicated to this activity.</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input
                        id="hoursSpent"
                        type="number"
                        value={hoursSpent}
                        required
                        onChange={(e) => setHoursSpent(e.target.value)}
                        placeholder="e.g., 2.5"
                        min="0.1"
                        step="0.1"
                        className={errors.hoursSpent ? "border-red-500" : ""}
                      />
                      {errors.hoursSpent && (
                        <p className="text-sm text-red-500">{errors.hoursSpent}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes" className="font-medium">
                      Reflection & Notes
                    </Label>
                    <Textarea
                      id="notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="What did you learn? How will you apply this knowledge? Key takeaways..."
                      rows={4}
                    />
                  </div>
                </CardContent>
              </Card>
              {/* Action Buttons */}
              <div className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/my-activities")}
                >
                  Cancel
                </Button>
                <Button type="submit" className="bg-red-600 hover:bg-red-700">
                  Continue to Credentials
                </Button>
              </div>
            </form>
          )}

          {/* Step 2: Program Assignment */}
          {!loading && currentStep === 2 && (
            <form onSubmit={handleStep2Submit} className="space-y-6">
              {/* Activity Summary */}
              <Card className="bg-gray-50 border border-gray-200">
                <CardHeader>
                  <CardTitle className="font-semibold">Activity Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1 mb-4">
                    <h3 className="font-semibold text-lg">{title}</h3>
                    {description && (
                      <p className="text-sm text-muted-foreground">{description}</p>
                    )}
                  </div>
                  <div className="flex items-center flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground pt-1">
                    <span>
                      Provider:{" "}
                      <span className="font-medium text-foreground">
                        {provider || "Not specified"}
                      </span>
                    </span>
                    <span className="bg-gray-200 px-2 py-1 rounded text-gray-800">
                      {activityType}
                    </span>
                    <span>
                      Hours:{" "}
                      <span className="font-medium text-foreground">{hoursSpent}</span>
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Program Assignment */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Assign to Credentials</CardTitle>
                  <CardDescription>
                    Select which credentials this activity should be logged for and choose
                    the appropriate category for each.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <EditProgramAssignment
                    enrollments={enrollments}
                    selectedEnrollmentIds={selectedEnrollmentIds}
                    programCategories={programCategories}
                    onEnrollmentChange={handleEnrollmentChange}
                    onCategoryChange={handleCategoryChange}
                    errors={errors}
                  />
                </CardContent>
              </Card>

              {/* Points Preview */}
              {pointsPreview && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calculator className="w-5 h-5" />
                      Points Preview
                    </CardTitle>
                    <CardDescription>
                      Estimated CPD points for this activity in each of your selected
                      credentials. Each credential has its own requirements and point
                      scales.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {pointsPreview?.program_calculations?.map((calc) => (
                        <div
                          key={calc.enrollment_id}
                          className="flex justify-between items-center p-3 bg-muted rounded-lg"
                        >
                          <div>
                            <p className="font-medium">{calc.program_name}</p>
                            <p className="text-sm text-muted-foreground">
                              {calc.hours_counted} hours × {calc.points_per_hour}{" "}
                              points/hour
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-lg">{calc.total_points}</p>
                            <p className="text-sm text-muted-foreground">points</p>
                          </div>
                        </div>
                      )) || (
                        <div className="text-center text-muted-foreground py-4">
                          No calculations available
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Action Buttons */}
              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={() => setCurrentStep(1)}>
                  Back to Details
                </Button>
                <Button type="submit" className="bg-red-600 hover:bg-red-700">
                  Save Changes
                </Button>
              </div>
            </form>
          )}
        </TooltipProvider>
      </div>
    </div>
  );
}
