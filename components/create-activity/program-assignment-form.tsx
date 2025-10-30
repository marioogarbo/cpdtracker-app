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
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Plus, BookOpen, Award, Calculator, ArrowLeft, Calendar } from "lucide-react";
import type { CpdActivity, CPDWorkflowData, ActivityPointsPreview } from "@/lib/types";

interface ProgramAssignmentFormProps {
  selectedActivity: CpdActivity | null;
  title: string;
  description: string;
  provider: string;
  category: string;
  hoursSpent: number | string;
  workflowData: CPDWorkflowData | null;
  selectedEnrollmentIds: string[];
  onEnrollmentChange: (enrollmentId: string, checked: boolean) => void;
  pointsPreview: ActivityPointsPreview | null;
  errors: Record<string, string>;
  isLoading: boolean;
  onBack: () => void;
  onEditDetails: () => void;
  onChangeActivity: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

export function ProgramAssignmentForm({
  selectedActivity,
  title,
  description,
  provider,
  category,
  hoursSpent,
  workflowData,
  selectedEnrollmentIds,
  onEnrollmentChange,
  pointsPreview,
  errors,
  isLoading,
  onBack,
  onEditDetails,
  onChangeActivity,
  onSubmit,
}: ProgramAssignmentFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Activity Summary */}
      {selectedActivity ? (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-green-600" />
              Selected Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-lg">{selectedActivity.title}</h3>{" "}
                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                  <span>{selectedActivity.provider}</span>
                  <Badge variant="secondary">
                    {selectedActivity.activity_type_display ||
                      selectedActivity.activity_type}
                  </Badge>
                  <span>{selectedActivity.default_points_per_hour} points/hour</span>
                  {(selectedActivity.start_datetime || selectedActivity.end_datetime) && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {selectedActivity.start_datetime &&
                        new Date(selectedActivity.start_datetime).toLocaleDateString()}
                      {selectedActivity.start_datetime &&
                        selectedActivity.end_datetime &&
                        " - "}
                      {selectedActivity.end_datetime &&
                        new Date(selectedActivity.end_datetime).toLocaleDateString()}
                    </span>
                  )}
                </div>
                {selectedActivity.description && (
                  <p className="text-sm text-muted-foreground mt-2">
                    {selectedActivity.description}
                  </p>
                )}
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={onChangeActivity}>
                Change Activity
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" />
              Manual Activity Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-lg">{title}</h3>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                  {provider && <span>{provider}</span>}
                  <Badge variant="secondary">
                    {workflowData?.activity_categories.find((c) => c.value === category)
                      ?.label || category}
                  </Badge>
                  <span>{hoursSpent} hours</span>
                </div>
                {description && (
                  <p className="text-sm text-muted-foreground mt-2">{description}</p>
                )}
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={onEditDetails}>
                Edit Details
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Program Assignment */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Award className="w-5 h-5" />
            Program Assignment
          </CardTitle>
          <CardDescription>
            Select which program enrollments this activity should count toward.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {workflowData?.user_enrollments
              ?.filter((e) => e.is_active)
              ?.map((enrollment) => (
                <div
                  key={enrollment.id}
                  className="flex items-center space-x-3 p-3 border rounded-lg"
                >
                  <Checkbox
                    id={enrollment.id}
                    checked={selectedEnrollmentIds.includes(enrollment.id)}
                    onCheckedChange={(checked) =>
                      onEnrollmentChange(enrollment.id, checked as boolean)
                    }
                  />
                  <div className="flex-1">
                    <Label
                      htmlFor={enrollment.id}
                      className="text-sm font-medium cursor-pointer"
                    >
                      {enrollment.program_name || "Unknown Program"}
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      {enrollment.program_provider || "Unknown Provider"} •{" "}
                      {enrollment.methodology || "Unknown Methodology"} • Cycle:{" "}
                      {enrollment.cycle_start_date
                        ? new Date(enrollment.cycle_start_date).toLocaleDateString()
                        : "Unknown"}{" "}
                      -{" "}
                      {enrollment.cycle_end_date
                        ? new Date(enrollment.cycle_end_date).toLocaleDateString()
                        : "Unknown"}
                    </p>
                    <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                      {enrollment.accumulated_hours_display !== null && (
                        <span>Hours: {enrollment.accumulated_hours_display || 0}</span>
                      )}
                      {enrollment.accumulated_points_display !== null && (
                        <span>Points: {enrollment.accumulated_points_display || 0}</span>
                      )}
                    </div>
                  </div>
                </div>
              )) || (
              <div className="text-center text-muted-foreground py-4">
                No active enrollments found
              </div>
            )}
          </div>
          {errors.enrollments && (
            <p className="text-sm text-red-500 mt-2">{errors.enrollments}</p>
          )}
        </CardContent>
      </Card>

      {/* Points Preview */}
      {pointsPreview && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calculator className="w-5 h-5 text-green-600" />
              Points Preview
            </CardTitle>
            <CardDescription>
              Estimated points this activity will earn for each program
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pointsPreview?.program_calculations?.map((calc) => (
                <div
                  key={calc.enrollment_id}
                  className="flex justify-between items-center p-3 bg-white rounded-lg border"
                >
                  <div>
                    <p className="font-medium">
                      {calc.program_name || "Unknown Program"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {calc.points_per_hour || 0} points/hour •{" "}
                      {calc.program_methodology || "Unknown Methodology"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-green-600">
                      +{calc.total_points || 0} points
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {calc.hours_counted || 0} hours counted
                    </p>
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

      {/* Submit */}
      <Card>
        <CardFooter className="flex justify-between">
          <Button type="button" variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Details
          </Button>
          <Button
            type="submit"
            disabled={isLoading || selectedEnrollmentIds.length === 0}
            className="bg-red-600 hover:bg-red-700"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Logging Activity...
              </>
            ) : (
              <>
                <Award className="w-4 h-4 mr-2" />
                Log CPD Activity
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
