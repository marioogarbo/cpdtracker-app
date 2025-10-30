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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, ArrowLeft, ArrowRight, Calendar, Info } from "lucide-react";
import { ACTIVITY_TYPE_OPTIONS } from "@/lib/constants/activity-types";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ManualActivityDetailsFormProps {
  title: string;
  setTitle: (title: string) => void;
  description: string;
  setDescription: (description: string) => void;
  category: string;
  setCategory: (category: string) => void;
  provider: string;
  setProvider: (provider: string) => void;
  completedAt: string;
  setCompletedAt: (date: string) => void;
  hoursSpent: number | string;
  setHoursSpent: (hours: number | string) => void;
  startDateTime: string;
  setStartDateTime: (dateTime: string) => void;
  endDateTime: string;
  setEndDateTime: (dateTime: string) => void;
  notes: string;
  setNotes: (notes: string) => void;
  evidenceFile: File | null;
  setEvidenceFile: (file: File | null) => void;
  errors: Record<string, string>;
  onBack: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ManualActivityDetailsForm({
  title,
  setTitle,
  description,
  setDescription,
  category,
  setCategory,
  provider,
  setProvider,
  completedAt,
  setCompletedAt,
  hoursSpent,
  setHoursSpent,
  startDateTime,
  setStartDateTime,
  endDateTime,
  setEndDateTime,
  notes,
  setNotes,
  evidenceFile,
  setEvidenceFile,
  errors,
  onBack,
  onSubmit,
}: ManualActivityDetailsFormProps) {
  return (
    <TooltipProvider>
      <form onSubmit={onSubmit} className="space-y-6">
        {/* Activity Details Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Activity Details
            </CardTitle>
            <CardDescription>
              Enter the basic information about your CPD activity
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
                {errors.title && <p className="text-sm text-red-500">{errors.title}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="category" className="block">
                  Activity Type <span className="text-red-500">*</span>
                </Label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger className={errors.category ? "border-red-500" : ""}>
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
                {errors.category && (
                  <p className="text-sm text-red-500">{errors.category}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide a brief overview of the activity, if applicable."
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
                    Start Date & Time{" "}
                    <span className="text-sm font-normal text-muted-foreground">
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
                    End Date & Time{" "}
                    <span className="text-sm font-normal text-muted-foreground">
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
              Provide details about when and how you completed this activity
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
                  onChange={(e) => setCompletedAt(e.target.value)}
                  max={new Date().toISOString().split("T")[0]}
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
                      Upload certificates, completion documents, or other supporting
                      evidence.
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
