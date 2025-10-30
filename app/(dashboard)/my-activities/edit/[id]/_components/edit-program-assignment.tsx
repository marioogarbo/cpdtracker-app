import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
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
import { Award, CheckCircle, AlertCircle } from "lucide-react";

interface Enrollment {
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
  categories: ProgramCategory[];
}

interface ProgramCategory {
  id: string;
  category_code: string;
  category_name: string;
  category_description: string;
  points_per_hour: number;
  sort_order: number;
}

interface EditProgramAssignmentProps {
  enrollments: Enrollment[];
  selectedEnrollmentIds: string[];
  programCategories: { [enrollmentId: string]: string };
  onEnrollmentChange: (enrollmentId: string, checked: boolean) => void;
  onCategoryChange: (enrollmentId: string, category: string) => void;
  errors: Record<string, string>;
}

export function EditProgramAssignment({
  enrollments,
  selectedEnrollmentIds,
  programCategories,
  onEnrollmentChange,
  onCategoryChange,
  errors,
}: EditProgramAssignmentProps) {
  // Debug logging
  console.log("EditProgramAssignment received:", {
    enrollments: enrollments.length,
    selectedEnrollmentIds,
    programCategories,
    enrollmentIds: enrollments.map((e) => e.enrollment_id),
  });

  return (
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
        {enrollments.map((enrollment) => {
          const isSelected = selectedEnrollmentIds.includes(enrollment.enrollment_id);
          const selectedCategory = programCategories[enrollment.enrollment_id];
          const availableCategories = enrollment.categories.map((cat) => ({
            value: cat.id,
            code: cat.category_code,
            label: `${cat.category_code} - ${cat.category_name}`,
            description: cat.category_description,
            points_per_hour: cat.points_per_hour,
          }));

          return (
            <div
              key={enrollment.enrollment_id}
              className={`border rounded-lg p-4 space-y-3 transition-colors ${
                isSelected ? "border-blue-200 bg-blue-50" : "border-gray-200"
              }`}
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
                      className="font-medium cursor-pointer text-base"
                    >
                      {enrollment.program_name}
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      {enrollment.program_provider}
                    </p>
                    <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                      <span>Hours: {enrollment.accumulated_hours}</span>
                      <span>Points: {enrollment.accumulated_points}</span>
                    </div>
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
            <p className="font-medium mb-2">No programs selected</p>
            <p className="text-sm">
              Select the credentialing programs this activity should count toward
            </p>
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
  );
}
