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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Award,
  Calculator,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Lock,
  Calendar,
} from "lucide-react";
import type {
  CpdActivity,
  ActivityPointsPreview,
  EnrollmentsWithCategoriesResponse,
} from "@/lib/types";

interface ProgramAssignmentFormEnhancedProps {
  selectedActivity: CpdActivity | null;
  title: string;
  description: string;
  provider: string;
  category: string;
  hoursSpent: number | string;
  enrollmentsData: EnrollmentsWithCategoriesResponse;
  selectedEnrollmentIds: string[];
  programCategories: { [enrollmentId: string]: string };
  onEnrollmentChange: (enrollmentId: string, checked: boolean) => void;
  onCategoryChange: (enrollmentId: string, category: string) => void;
  pointsPreview: ActivityPointsPreview | null;
  errors: Record<string, string>;
  isLoading: boolean;
  onBack: () => void;
  onEditDetails: () => void;
  onChangeActivity: () => void;
  onChangeSource: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

export function ProgramAssignmentFormEnhanced({
  selectedActivity,
  title,
  description,
  provider,
  category,
  hoursSpent,
  enrollmentsData,
  selectedEnrollmentIds,
  programCategories,
  onEnrollmentChange,
  onCategoryChange,
  pointsPreview,
  errors,
  isLoading,
  onBack,
  onSubmit,
}: ProgramAssignmentFormEnhancedProps) {
  const isFromCatalog = selectedActivity !== null;
  const formIsValid =
    selectedEnrollmentIds.length > 0 &&
    selectedEnrollmentIds.every((id) => programCategories[id]);

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Activity Summary */}
      <Card className="bg-gray-50 border border-gray-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              <CardTitle className="font-semibold">Activity Summary</CardTitle>
            </div>
            <Badge className="bg-gray-200 text-gray-800">
              {isFromCatalog ? "Catalog Activity" : "Manual Entry"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1 mb-4">
            <h3 className="font-semibold text-lg">{title}</h3>
            {description && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}
          </div>{" "}
          <div className="flex items-center flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground pt-1">
            <span>
              Provider:{" "}
              <span className="font-medium text-foreground">
                {provider || "Not specified"}
              </span>
            </span>
            <Badge className="bg-gray-200 text-gray-800">{category}</Badge>
            <span>
              Hours: <span className="font-medium text-foreground">{hoursSpent}</span>
            </span>
            {isFromCatalog && (
              <span>
                Points:{" "}
                <span className="font-medium text-foreground">
                  {selectedActivity?.default_points_per_hour} points/hour
                </span>
              </span>
            )}
            {isFromCatalog &&
              (selectedActivity?.start_datetime || selectedActivity?.end_datetime) && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {selectedActivity?.start_datetime &&
                    new Date(selectedActivity.start_datetime).toLocaleDateString()}
                  {selectedActivity?.start_datetime &&
                    selectedActivity?.end_datetime &&
                    " - "}
                  {selectedActivity?.end_datetime &&
                    new Date(selectedActivity.end_datetime).toLocaleDateString()}
                </span>
              )}
          </div>
        </CardContent>
      </Card>

      {/* Program Selection and Category Assignment */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            Assign to Credentials
          </CardTitle>
          <CardDescription>
            Select which credentials this activity should be logged for and choose the
            appropriate category for each.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {enrollmentsData.enrollments.map((enrollment) => {
            const isSelected = selectedEnrollmentIds.includes(enrollment.enrollment_id);
            const selectedCategory = programCategories[enrollment.enrollment_id];
            const availableCategories = enrollment.categories.map((cat) => ({
              value: cat.id, // Use ID instead of category_code for better data integrity
              code: cat.category_code, // Keep code for display purposes
              label: `${cat.category_code} - ${cat.category_name}`,
              description: cat.category_description,
              points_per_hour: cat.points_per_hour,
            }));

            return (
              <div
                key={enrollment.enrollment_id}
                className="border rounded-lg p-4 space-y-3"
              >
                <div className="flex items-start space-x-3">
                  <Checkbox
                    id={`enrollment-${enrollment.enrollment_id}`}
                    checked={isSelected}
                    onCheckedChange={(checked) =>
                      onEnrollmentChange(enrollment.enrollment_id, checked as boolean)
                    }
                    className="mt-1"
                  />
                  <div className="flex-1 space-y-2">
                    <div>
                      <Label
                        htmlFor={`enrollment-${enrollment.enrollment_id}`}
                        className="font-medium cursor-pointer"
                      >
                        {enrollment.program_name}
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        {enrollment.program_provider}
                      </p>
                    </div>

                    {isSelected && (
                      <div className="space-y-3">
                        <Label className="text-sm font-medium">
                          Select Category *
                          <span className="text-muted-foreground font-normal ml-1">
                            ({availableCategories.length} categories available)
                          </span>
                        </Label>

                        {/* Category Dialog with Table */}
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full justify-between"
                              type="button"
                            >
                              {selectedCategory ? (
                                <span className="flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4 text-green-600" />
                                  {
                                    availableCategories.find(
                                      (c) => c.value === selectedCategory
                                    )?.label
                                  }
                                </span>
                              ) : (
                                <span className="text-muted-foreground">
                                  Choose a category...
                                </span>
                              )}
                              <Badge variant="secondary" className="ml-2">
                                {availableCategories.length}
                              </Badge>
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="w-[90vw] max-w-[1200px] max-h-[80vh] overflow-hidden">
                            <DialogHeader>
                              <DialogTitle>Select CPD Category</DialogTitle>
                              <DialogDescription>
                                Choose the most appropriate category for this activity in{" "}
                                {enrollment.program_name}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="overflow-auto max-h-[60vh]">
                              <Table>
                                <TableHeader className="sticky top-0 bg-background">
                                  <TableRow className="bg-muted/50">
                                    <TableHead className="w-12">Select</TableHead>
                                    <TableHead className="w-20">Code</TableHead>
                                    <TableHead>Category Name</TableHead>
                                    <TableHead className="w-24 text-right">
                                      Points/Hour
                                    </TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {availableCategories.map((cat) => (
                                    <TableRow
                                      key={cat.value}
                                      className={`cursor-pointer hover:bg-muted/50 ${
                                        selectedCategory === cat.value
                                          ? "bg-blue-50 border-l-4 border-l-blue-500"
                                          : ""
                                      }`}
                                      onClick={() =>
                                        onCategoryChange(
                                          enrollment.enrollment_id,
                                          cat.value
                                        )
                                      }
                                    >
                                      <TableCell>
                                        <div className="flex justify-center">
                                          {selectedCategory === cat.value ? (
                                            <CheckCircle className="w-4 h-4 text-blue-600" />
                                          ) : (
                                            <div className="w-4 h-4 border-2 border-gray-300 rounded-full"></div>
                                          )}
                                        </div>
                                      </TableCell>
                                      <TableCell className="font-mono font-medium">
                                        {cat.code}
                                      </TableCell>
                                      <TableCell>
                                        <div>
                                          <div className="font-medium">
                                            {cat.label.split(" - ")[1]}
                                          </div>
                                          <div className="text-sm text-muted-foreground mt-1">
                                            {cat.description}
                                          </div>
                                        </div>
                                      </TableCell>
                                      <TableCell className="text-right font-medium">
                                        {cat.points_per_hour}
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          </DialogContent>
                        </Dialog>

                        {selectedCategory && (
                          <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-3 rounded-lg">
                            <CheckCircle className="w-4 h-4" />
                            <span className="font-medium">
                              Selected:{" "}
                              {
                                availableCategories.find(
                                  (c) => c.value === selectedCategory
                                )?.label
                              }
                            </span>
                            <span className="text-muted-foreground">
                              •{" "}
                              {
                                availableCategories.find(
                                  (c) => c.value === selectedCategory
                                )?.points_per_hour
                              }{" "}
                              points per hour
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {selectedEnrollmentIds.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Award className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Select at least one credential to continue</p>
            </div>
          )}

          {errors.enrollments && (
            <div className="flex items-center gap-2 text-red-600 text-sm">
              <AlertCircle className="w-4 h-4" />
              {errors.enrollments}
            </div>
          )}

          {errors.categories && (
            <div className="flex items-center gap-2 text-red-600 text-sm">
              <AlertCircle className="w-4 h-4" />
              {errors.categories}
            </div>
          )}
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
              Estimated CPD points for this activity in each of your selected credentials.
              Each credential has its own requirements and point scales.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pointsPreview.program_calculations.map((calc) => (
                <div
                  key={calc.enrollment_id}
                  className="flex justify-between items-center p-3 bg-muted rounded-lg"
                >
                  <div>
                    <p className="font-medium">{calc.program_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {calc.hours_counted} hours × {calc.points_per_hour} points/hour
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-lg">{calc.total_points}</p>
                    <p className="text-sm text-muted-foreground">points</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Form Actions */}
      <Card>
        <CardFooter className="flex justify-between">
          <Button type="button" variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Details
          </Button>
          <Button
            type="submit"
            disabled={isLoading || !formIsValid}
            className="bg-red-600 hover:bg-red-700"
          >
            {isLoading ? "Logging Activity..." : "Log CPD Activity"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
