import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Calendar, ArrowLeft, ArrowRight, Lock, Info } from "lucide-react";
import type { CpdActivity } from "@/lib/types";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface CatalogActivityCustomizationFormProps {
  selectedActivity: CpdActivity;
  completedAt: string;
  setCompletedAt: (date: string) => void;
  hoursSpent: number | string;
  setHoursSpent: (hours: number | string) => void;
  notes: string;
  setNotes: (notes: string) => void;
  evidenceFile: File | null;
  setEvidenceFile: (file: File | null) => void;
  errors: Record<string, string>;
  onBack: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onChangeActivity: () => void;
  minDate?: string;
  maxDate?: string;
}

export function CatalogActivityCustomizationForm({
  selectedActivity,
  completedAt,
  setCompletedAt,
  hoursSpent,
  setHoursSpent,
  notes,
  setNotes,
  evidenceFile,
  setEvidenceFile,
  errors,
  onBack,
  onSubmit,
  onChangeActivity,
  minDate,
  maxDate,
}: CatalogActivityCustomizationFormProps) {
  // Helper function to get the minimum allowed completion date
  const getMinCompletionDate = () => {
    if (selectedActivity.start_datetime) {
      // Convert to date and format as YYYY-MM-DD for input[type="date"]
      const startDate = new Date(selectedActivity.start_datetime);
      return startDate.toISOString().split("T")[0];
    }
    return undefined;
  };

  // Helper function to get the maximum allowed completion date
  const getMaxCompletionDate = () => {
    if (selectedActivity.end_datetime) {
      const activityEnd = new Date(selectedActivity.end_datetime);
      return activityEnd.toISOString().split("T")[0];
    }
    // If no end date specified, allow up to today
    return new Date().toISOString().split("T")[0];
  };

  // ALTERNATIVE SIMPLER APPROACH: If you want more lenient validation,
  // you can replace the above functions with:
  // const getMinCompletionDate = () => undefined; // Allow any past date
  // const getMaxCompletionDate = () => {
  //   if (selectedActivity.end_datetime) {
  //     return new Date(selectedActivity.end_datetime).toISOString().split("T")[0];
  //   }
  //   return undefined; // No max restriction if no end date
  // };

  // Generate validation message for completion date
  const getCompletionDateTooltip = () => {
    const startDate = selectedActivity.start_datetime
      ? new Date(selectedActivity.start_datetime).toLocaleDateString()
      : null;
    const endDate = selectedActivity.end_datetime
      ? new Date(selectedActivity.end_datetime).toLocaleDateString()
      : null;

    if (startDate && endDate) {
      return `The date you finished the activity. Must be between ${startDate} and ${endDate}.`;
    } else if (startDate) {
      return `The date you finished the activity. Must be on or after ${startDate}.`;
    } else if (endDate) {
      return `The date you finished the activity. Must be on or before ${endDate}.`;
    }
    return "The date you finished the activity.";
  };

  return (
    <TooltipProvider>
      <form onSubmit={onSubmit} className="space-y-6">
        {/* Activity Selection Details */}
        <Card className="bg-gray-50 border border-gray-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 font-semibold">
                <Lock className="w-5 h-5" />
                Selected Activity
              </CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onChangeActivity}
                className="bg-white hover:bg-gray-50"
              >
                Change
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1 mb-4">
              <h3 className="font-semibold text-lg">
                {selectedActivity.title}
              </h3>
              <p className="text-sm text-muted-foreground">
                {selectedActivity.description}
              </p>
            </div>{" "}
            <div className="flex items-center flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground pt-1">
              <span>
                Provider:{" "}
                <span className="font-medium text-foreground">
                  {selectedActivity.provider}
                </span>
              </span>
              <Badge className="bg-gray-200 text-gray-800">
                {selectedActivity.activity_type_display ||
                  selectedActivity.activity_type}
              </Badge>
              <span>
                Points:{" "}
                <span className="font-medium text-foreground">
                  {selectedActivity.default_points_per_hour} points/hour
                </span>
              </span>
              {(selectedActivity.start_datetime ||
                selectedActivity.end_datetime) && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {selectedActivity.start_datetime &&
                    new Date(
                      selectedActivity.start_datetime
                    ).toLocaleDateString()}
                  {selectedActivity.start_datetime &&
                    selectedActivity.end_datetime &&
                    " - "}
                  {selectedActivity.end_datetime &&
                    new Date(
                      selectedActivity.end_datetime
                    ).toLocaleDateString()}
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Activity Customization Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              {(() => {
                const today = new Date();
                const isActivityInFuture =
                  selectedActivity.start_datetime &&
                  new Date(selectedActivity.start_datetime) > today;

                if (isActivityInFuture) {
                  return "Pre-register Completion Details";
                }
                return "Completion Details";
              })()}
            </CardTitle>
            <CardDescription>
              {(() => {
                const today = new Date();
                const isActivityInFuture =
                  selectedActivity.start_datetime &&
                  new Date(selectedActivity.start_datetime) > today;

                if (isActivityInFuture) {
                  return "Set when you plan to complete this future activity. You can update these details later.";
                }
                return "Provide your completion details for this activity";
              })()}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="completedAt" className="block font-medium">
                    Date Completed
                  </Label>
                  <Tooltip>
                    <TooltipTrigger type="button">
                      <Info className="w-4 h-4 text-gray-400" />
                    </TooltipTrigger>
                    <TooltipContent>
                      {getCompletionDateTooltip()}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input
                  id="completedAt"
                  type="date"
                  value={completedAt}
                  onChange={(e) => setCompletedAt(e.target.value)}
                  min={minDate || getMinCompletionDate()}
                  max={maxDate || getMaxCompletionDate()}
                  className={errors.completedAt ? "border-red-500" : ""}
                  required
                />
                {errors.completedAt && (
                  <div className="text-red-600 text-xs mt-1">
                    {errors.completedAt}
                  </div>
                )}
                {(selectedActivity.start_datetime ||
                  selectedActivity.end_datetime) && (
                  <p className="text-xs text-muted-foreground">
                    Valid date range:{" "}
                    {selectedActivity.start_datetime
                      ? new Date(
                          selectedActivity.start_datetime
                        ).toLocaleDateString()
                      : "Any date"}
                    {" - "}
                    {selectedActivity.end_datetime
                      ? new Date(
                          selectedActivity.end_datetime
                        ).toLocaleDateString()
                      : "Today"}
                  </p>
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

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="evidenceFile" className="font-medium">
                  Supporting Evidence
                </Label>
                <Tooltip>
                  <TooltipTrigger type="button">
                    <Info className="w-4 h-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      Upload certificates, completion documents, or other
                      supporting evidence.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Input
                id="evidenceFile"
                type="file"
                onChange={(e) =>
                  setEvidenceFile(e.target.files ? e.target.files[0] : null)
                }
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              />
              {evidenceFile && (
                <p className="text-sm text-muted-foreground pt-1">
                  Selected: {evidenceFile.name}
                </p>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button type="button" variant="outline" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Source
            </Button>
            <Button type="submit" className="bg-red-600 hover:bg-red-700">
              Continue to Programs
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardFooter>
        </Card>
      </form>
    </TooltipProvider>
  );
}
