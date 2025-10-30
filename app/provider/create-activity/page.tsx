"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Calendar,
  FileText,
  Globe,
  AlertCircle,
  Check,
  Info,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import {
  createProviderCPDActivity,
  getProfessions,
} from "@/lib/api/cpd-activities";

interface FormData {
  title: string;
  description: string;
  provider: string;
  activity_type: string;
  start_datetime: string;
  end_datetime: string;
  default_points_per_hour: number;
  link: string;
  recommended_professions: string[];
  thumbnail?: File;
}

interface FormErrors {
  [key: string]: string;
}

const ACTIVITY_TYPES = [
  { value: "course", label: "Course" },
  { value: "workshop", label: "Workshop" },
  { value: "seminar", label: "Seminar" },
  { value: "webinar", label: "Webinar" },
  { value: "conference", label: "Conference" },
  { value: "certification", label: "Certification" },
  { value: "self_study", label: "Self Study" },
  { value: "mentoring", label: "Mentoring" },
  { value: "research", label: "Research" },
  { value: "other", label: "Other" },
];

export default function CreateActivityPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    title: "",
    description: "",
    provider: "",
    activity_type: "",
    start_datetime: "",
    end_datetime: "",
    default_points_per_hour: 1.0,
    link: "",
    recommended_professions: [],
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [professions, setProfessions] = useState<
    { id: string; name: string }[]
  >([]);
  const [isLoadingProfessions, setIsLoadingProfessions] = useState(true);

  // Load professions on mount
  useEffect(() => {
    async function loadData() {
      setIsLoadingProfessions(true);

      try {
        const professionsResponse = await getProfessions();

        if (
          professionsResponse.status === "success" &&
          professionsResponse.data
        ) {
          setProfessions(professionsResponse.data);
        } else {
          toast.error("Failed to load professions");
        }
      } catch (error) {
        console.error("Error loading data:", error);
        toast.error("Failed to load form data");
      } finally {
        setIsLoadingProfessions(false);
      }
    }

    loadData();
  }, []);
  const handleInputChange = (
    field: keyof FormData,
    value: string | number | string[] | File
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Required field validations
    if (!formData.title.trim()) {
      newErrors.title = "Activity title is required";
    } else if (formData.title.trim().length < 3) {
      newErrors.title = "Title must be at least 3 characters long";
    } else if (formData.title.trim().length > 400) {
      newErrors.title = "Title must not exceed 400 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    } else if (formData.description.trim().length < 10) {
      newErrors.description = "Description must be at least 10 characters long";
    }

    if (!formData.provider.trim()) {
      newErrors.provider = "Provider/Organization name is required";
    } else if (formData.provider.trim().length > 255) {
      newErrors.provider = "Provider name must not exceed 255 characters";
    }

    if (!formData.activity_type) {
      newErrors.activity_type = "Activity type is required";
    }

    // Points validation
    if (formData.default_points_per_hour <= 0) {
      newErrors.default_points_per_hour =
        "Points per hour must be greater than 0";
    } else if (formData.default_points_per_hour > 999.9) {
      newErrors.default_points_per_hour = "Points per hour cannot exceed 999.9";
    }

    // Date validations
    if (formData.start_datetime) {
      const startDate = new Date(formData.start_datetime);
      const twoYearsFromNow = new Date();
      twoYearsFromNow.setFullYear(twoYearsFromNow.getFullYear() + 2);

      if (startDate > twoYearsFromNow) {
        newErrors.start_datetime =
          "Start date cannot be more than 2 years in the future";
      }
    }

    if (formData.start_datetime && formData.end_datetime) {
      const startDate = new Date(formData.start_datetime);
      const endDate = new Date(formData.end_datetime);

      if (endDate <= startDate) {
        newErrors.end_datetime =
          "End date and time must be after start date and time";
      }
    }

    // URL validation
    if (formData.link && !isValidUrl(formData.link)) {
      newErrors.link =
        "Please enter a valid URL (including http:// or https://)";
    }

    // File size validation for thumbnail
    if (formData.thumbnail) {
      const maxFileSize = 5 * 1024 * 1024; // 5MB in bytes
      if (formData.thumbnail.size > maxFileSize) {
        newErrors.thumbnail = "Thumbnail file size must be less than 5MB";
      }

      const allowedTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/gif",
        "image/webp",
      ];
      if (!allowedTypes.includes(formData.thumbnail.type)) {
        newErrors.thumbnail =
          "Thumbnail must be a valid image file (JPEG, PNG, GIF, or WebP)";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the errors before submitting");
      // Scroll to first error
      const firstErrorElement = document.querySelector(".border-red-500");
      if (firstErrorElement) {
        firstErrorElement.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      return;
    }

    setIsLoading(true);

    try {
      const response = await createProviderCPDActivity(formData);

      if (response.status === "success") {
        toast.success(
          "CPD activity created successfully and submitted for approval!"
        );
        router.push("/provider/dashboard");
      } else {
        toast.error(response.message || "Failed to create activity");

        // Handle specific field errors if available
        if (response.data && typeof response.data === "object") {
          const fieldErrors: FormErrors = {};
          Object.entries(response.data).forEach(([field, messages]) => {
            if (Array.isArray(messages) && messages.length > 0) {
              fieldErrors[field] = messages[0];
            }
          });
          if (Object.keys(fieldErrors).length > 0) {
            setErrors(fieldErrors);
          }
        }
      }
    } catch (error) {
      console.error("Error creating activity:", error);
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  const toggleProfession = (professionId: string) => {
    const currentProfessions = formData.recommended_professions;
    const newProfessions = currentProfessions.includes(professionId)
      ? currentProfessions.filter((id) => id !== professionId)
      : [...currentProfessions, professionId];

    handleInputChange("recommended_professions", newProfessions);
  };
  return (
    <TooltipProvider>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {" "}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Create CPD Activity
          </h1>
          <p className="text-gray-600">
            Create a new CPD activity for professionals to discover and enroll
            in. Activities are reviewed for quality and compliance before being
            published to our catalog.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Basic Information
              </CardTitle>
              <CardDescription>
                Provide the essential details about your CPD activity
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {" "}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Activity Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    placeholder="e.g., Certificate III in Fire Protection"
                    className={errors.title ? "border-red-500" : ""}
                  />
                  {errors.title && (
                    <p className="text-sm text-red-500">{errors.title}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="provider">Provider/Organization *</Label>
                    <Tooltip>
                      <TooltipTrigger type="button">
                        <Info className="w-4 h-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>
                          The organization or company offering this activity
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Input
                    id="provider"
                    value={formData.provider}
                    onChange={(e) =>
                      handleInputChange("provider", e.target.value)
                    }
                    placeholder="e.g., Fire Industry Academy"
                    className={errors.provider ? "border-red-500" : ""}
                  />
                  {errors.provider && (
                    <p className="text-sm text-red-500">{errors.provider}</p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    handleInputChange("description", e.target.value)
                  }
                  placeholder="Provide a detailed description of the activity, learning outcomes, and target audience..."
                  rows={4}
                  className={errors.description ? "border-red-500" : ""}
                />
                {errors.description && (
                  <p className="text-sm text-red-500">{errors.description}</p>
                )}
              </div>{" "}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="thumbnail">Activity Thumbnail</Label>
                  <Tooltip>
                    <TooltipTrigger type="button">
                      <Info className="w-4 h-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>
                        Upload an image to represent your activity. Max size:
                        5MB. Supported formats: JPEG, PNG, GIF, WebP.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input
                  id="thumbnail"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleInputChange("thumbnail", file);
                    }
                  }}
                  className={errors.thumbnail ? "border-red-500" : ""}
                />
                {errors.thumbnail && (
                  <p className="text-sm text-red-500">{errors.thumbnail}</p>
                )}
                {formData.thumbnail && (
                  <p className="text-sm text-green-600">
                    Selected: {formData.thumbnail.name} (
                    {(formData.thumbnail.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="activity_type">Activity Type *</Label>
                  <Select
                    value={formData.activity_type}
                    onValueChange={(value) =>
                      handleInputChange("activity_type", value)
                    }
                  >
                    <SelectTrigger
                      className={errors.activity_type ? "border-red-500" : ""}
                    >
                      <SelectValue placeholder="Select activity type" />
                    </SelectTrigger>
                    <SelectContent>
                      {ACTIVITY_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.activity_type && (
                    <p className="text-sm text-red-500">
                      {errors.activity_type}
                    </p>
                  )}
                </div>{" "}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="points">CPD Points per Hour *</Label>
                    <Tooltip>
                      <TooltipTrigger type="button">
                        <Info className="w-4 h-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>
                          How many CPD points participants will earn per hour
                          (0.1 - 999.9)
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Input
                    id="points"
                    type="number"
                    min="0.1"
                    max="999.9"
                    step="0.1"
                    value={formData.default_points_per_hour}
                    onChange={(e) =>
                      handleInputChange(
                        "default_points_per_hour",
                        parseFloat(e.target.value) || 0
                      )
                    }
                    className={
                      errors.default_points_per_hour ? "border-red-500" : ""
                    }
                  />
                  {errors.default_points_per_hour && (
                    <p className="text-sm text-red-500">
                      {errors.default_points_per_hour}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          {/* Schedule & Duration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Schedule & Duration
              </CardTitle>
              <CardDescription>
                Set the start and end dates for your activity (optional for
                self-paced content)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {" "}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="start_datetime">Start Date & Time</Label>
                    <Tooltip>
                      <TooltipTrigger type="button">
                        <Info className="w-4 h-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>
                          Optional: Set when the activity starts (leave blank
                          for self-paced activities)
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Input
                    id="start_datetime"
                    type="datetime-local"
                    value={formData.start_datetime}
                    onChange={(e) =>
                      handleInputChange("start_datetime", e.target.value)
                    }
                    className={errors.start_datetime ? "border-red-500" : ""}
                  />
                  {errors.start_datetime && (
                    <p className="text-sm text-red-500">
                      {errors.start_datetime}
                    </p>
                  )}
                </div>{" "}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="end_datetime">End Date & Time</Label>
                    <Tooltip>
                      <TooltipTrigger type="button">
                        <Info className="w-4 h-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>
                          Optional: Set when the activity ends (must be after
                          start date if both are set)
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Input
                    id="end_datetime"
                    type="datetime-local"
                    value={formData.end_datetime}
                    onChange={(e) =>
                      handleInputChange("end_datetime", e.target.value)
                    }
                    className={errors.end_datetime ? "border-red-500" : ""}
                  />
                  {errors.end_datetime && (
                    <p className="text-sm text-red-500">
                      {errors.end_datetime}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          {/* Additional Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Additional Information
              </CardTitle>
              <CardDescription>
                Provide additional resources and program associations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {" "}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="link">Activity Link/URL</Label>
                  <Tooltip>
                    <TooltipTrigger type="button">
                      <Info className="w-4 h-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>
                        Link to registration page, course materials, or
                        additional information (optional)
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input
                  id="link"
                  type="url"
                  value={formData.link}
                  onChange={(e) => handleInputChange("link", e.target.value)}
                  placeholder="https://example.com/activity-details"
                  className={errors.link ? "border-red-500" : ""}
                />
                {errors.link && (
                  <p className="text-sm text-red-500">{errors.link}</p>
                )}
              </div>{" "}
              {/* Recommended Professions */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Label>Recommended Professions</Label>
                  <Tooltip>
                    <TooltipTrigger type="button">
                      <Info className="w-4 h-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>
                        Select which professions this activity is most relevant
                        for. This helps professionals find activities suitable
                        for their field.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                {isLoadingProfessions ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="text-sm text-gray-500">
                      Loading professions...
                    </div>
                  </div>
                ) : professions.length === 0 ? (
                  <div className="text-sm text-gray-500 py-4">
                    No professions available. Contact support if this persists.
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="text-sm text-gray-600">
                      {formData.recommended_professions.length > 0 && (
                        <span className="text-green-600">
                          {formData.recommended_professions.length} profession
                          {formData.recommended_professions.length !== 1
                            ? "s"
                            : ""}{" "}
                          selected
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-60 overflow-y-auto border border-gray-200 rounded-lg p-3">
                      {professions.map((profession) => (
                        <div
                          key={profession.id}
                          className={`
                          flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all duration-200 hover:shadow-sm
                          ${
                            formData.recommended_professions.includes(
                              profession.id
                            )
                              ? "border-green-500 bg-green-50 shadow-sm"
                              : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                          }
                        `}
                          onClick={() => toggleProfession(profession.id)}
                        >
                          <div
                            className={`
                          w-4 h-4 rounded border-2 flex items-center justify-center transition-colors
                          ${
                            formData.recommended_professions.includes(
                              profession.id
                            )
                              ? "border-green-500 bg-green-500"
                              : "border-gray-300"
                          }
                        `}
                          >
                            {formData.recommended_professions.includes(
                              profession.id
                            ) && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-medium text-gray-900">
                              {profession.name}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    {formData.recommended_professions.length > 0 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleInputChange("recommended_professions", [])
                        }
                        className="mt-2"
                      >
                        Clear all selections
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>{" "}
          {/* Info Alert */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Review Process:</strong> Your activity will be submitted
              for review and approval before being made available to
              professionals. This typically takes 1-2 business days. You&apos;ll
              be notified via email once the review is complete, and you can
              track the status in your dashboard.
            </AlertDescription>
          </Alert>
          {/* Submit Button */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t">
            <div className="text-sm text-gray-600 order-2 sm:order-1">
              All fields marked with * are required
            </div>

            <div className="flex items-center gap-3 order-1 sm:order-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/provider/my-activities")}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="min-w-[140px]"
              >
                {isLoading ? "Creating..." : "Create Activity"}
              </Button>{" "}
            </div>
          </div>
        </form>
      </div>
    </TooltipProvider>
  );
}
