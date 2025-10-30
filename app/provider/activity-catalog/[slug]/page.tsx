"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { getCpdActivityById } from "@/lib/api/cpd-activities";
import { CpdActivity } from "@/lib/types";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActivityDetailSkeleton } from "@/components/ui/activity-detail-skeleton";
import {
  ArrowLeft,
  ExternalLink,
  Users,
  CalendarDays,
  Clock,
  Tag,
  Award,
  Info,
  FileText,
  Building2,
  ImageIcon,
  Star,
  CheckCircle,
} from "lucide-react";

export default function ProviderActivityDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [activity, setActivity] = useState<CpdActivity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check if this activity is recommended for the current user's profession
  const isRecommendedForUser =
    activity?.recommended_profession_names?.includes(user?.profession_name || "") ||
    false;

  useEffect(() => {
    const fetchActivity = async () => {
      if (!params.slug) return;

      setLoading(true);
      setError(null);
      try {
        const response = await getCpdActivityById(params.slug as string);
        if (response.status === "success" && response.data) {
          setActivity(response.data);
        } else {
          setError("Failed to load CPD activity details.");
        }
      } catch (err) {
        setError("An error occurred while fetching the activity details.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchActivity();
  }, [params.slug]);

  if (loading) {
    return <ActivityDetailSkeleton />;
  }

  if (error || !activity) {
    return (
      <div className="container mx-auto py-8 px-4 md:px-6">
        <Button
          onClick={() => router.back()}
          variant="ghost"
          className="mb-6 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Catalog
        </Button>
        <Alert variant="destructive" className="bg-red-50 border-red-200 text-red-700">
          <Info className="h-5 w-5 text-red-500" />
          <AlertTitle className="font-semibold">Error Loading Activity</AlertTitle>
          <AlertDescription>
            {error || "Activity not found. Please try again or go back to the catalog."}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 md:px-6">
      {/* Back Button */}
      <Button
        onClick={() => router.back()}
        variant="ghost"
        className="mb-6 hover:bg-gray-100 dark:hover:bg-gray-800"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Catalog
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recommendation Alert */}
          {isRecommendedForUser && user?.profession_name && (
            <Alert className="bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200">
              <Star className="h-5 w-5 text-red-600 dark:text-red-400" />
              <AlertTitle className="font-semibold">Recommended for You</AlertTitle>
              <AlertDescription>
                This activity is specifically recommended for {user.profession_name}{" "}
                professionals.
              </AlertDescription>
            </Alert>
          )}

          {/* Header Card */}
          <Card className="bg-white dark:bg-gray-800 shadow-lg">
            {activity.thumbnail ? (
              <div className="w-full h-64 overflow-hidden rounded-t-lg bg-gray-200 dark:bg-gray-700">
                <Image
                  src={activity.thumbnail}
                  alt={activity.title}
                  width={800}
                  height={256}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = "none";
                  }}
                />
              </div>
            ) : (
              <div className="w-full h-64 overflow-hidden rounded-t-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                <ImageIcon className="h-16 w-16 text-gray-400 dark:text-gray-500" />
              </div>
            )}
            <CardHeader className="p-6">
              <div className="flex flex-col space-y-4">
                <div className="flex flex-wrap gap-2">
                  {activity.activity_type_display && (
                    <Badge
                      variant="outline"
                      className="text-gray-600 border-gray-300 bg-gray-50 dark:text-gray-300 dark:border-gray-600 dark:bg-gray-800"
                    >
                      <Tag className="mr-1 h-3 w-3" />
                      {activity.activity_type_display}
                    </Badge>
                  )}
                  {activity.status_display && activity.status === "approved" && (
                    <Badge className="bg-red-600 hover:bg-red-700 text-white">
                      <Award className="mr-1 h-3 w-3" />
                      {activity.status_display}
                    </Badge>
                  )}
                  {isRecommendedForUser && user?.profession_name && (
                    <Badge
                      variant="outline"
                      className="text-red-700 border-red-400 bg-red-50 dark:text-red-300 dark:border-red-500 dark:bg-red-900/20"
                    >
                      <Star className="mr-1 h-3 w-3" />
                      Recommended
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-3xl font-bold text-gray-900 dark:text-gray-50">
                  {activity.title}
                </CardTitle>
                {activity.provider && (
                  <div className="flex items-center text-lg text-gray-600 dark:text-gray-400">
                    <Building2 className="mr-2 h-5 w-5" />
                    {activity.provider}
                  </div>
                )}
              </div>
            </CardHeader>
          </Card>

          {/* Description Card */}
          {activity.description && (
            <Card className="bg-white dark:bg-gray-800 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center text-xl font-semibold">
                  <FileText className="mr-2 h-5 w-5" />
                  Description
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                  {activity.description}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Programs & Professions */}
          {(activity.program_names?.length ||
            activity.recommended_profession_names?.length) && (
            <Card className="bg-white dark:bg-gray-800 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center text-xl font-semibold">
                  <Award className="mr-2 h-5 w-5" />
                  Applicable Programs & Professions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {activity.program_names?.length && (
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                      Credentialing Programs:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {activity.program_names.map((program, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                        >
                          {program}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {activity.recommended_profession_names?.length && (
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                      Recommended for:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {activity.recommended_profession_names.map((profession, index) => {
                        const isUserProfession = profession === user?.profession_name;
                        return (
                          <Badge
                            key={index}
                            variant="outline"
                            className={
                              isUserProfession
                                ? "border-red-500 text-red-700 bg-red-50 dark:border-red-400 dark:text-red-200 dark:bg-red-900/20 font-medium"
                                : "border-gray-300 text-gray-600 bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:bg-gray-800"
                            }
                          >
                            {isUserProfession ? (
                              <CheckCircle className="mr-1 h-3 w-3" />
                            ) : (
                              <Users className="mr-1 h-3 w-3" />
                            )}
                            {profession}
                            {isUserProfession && (
                              <span className="ml-1 text-xs">(You)</span>
                            )}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Activity Details */}
          <Card className="bg-white dark:bg-gray-800 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-semibold">Activity Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {activity.start_datetime && (
                <div className="flex items-start space-x-3">
                  <CalendarDays className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      Start Date
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(activity.start_datetime).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              )}

              {activity.end_datetime && (
                <div className="flex items-start space-x-3">
                  <Clock className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      End Date
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(activity.end_datetime).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              )}

              {activity.start_datetime && activity.end_datetime && (
                <div className="flex items-start space-x-3">
                  <Clock className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      Duration
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {Math.ceil(
                        (new Date(activity.end_datetime).getTime() -
                          new Date(activity.start_datetime).getTime()) /
                          (1000 * 60 * 60 * 24)
                      )}{" "}
                      day(s)
                    </p>
                  </div>
                </div>
              )}

              {activity.default_points_per_hour && (
                <div className="flex items-start space-x-3">
                  <Award className="h-5 w-5 text-gray-500 dark:text-gray-400 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      Points per Hour
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {activity.default_points_per_hour} CPD points
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <Card className="bg-white dark:bg-gray-800 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-semibold">Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {activity.link ? (
                <Button
                  asChild
                  className="w-full bg-red-600 hover:bg-red-700 text-white dark:bg-red-600 dark:hover:bg-red-700"
                  size="lg"
                >
                  <a
                    href={activity.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center"
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Visit Activity Page
                  </a>
                </Button>
              ) : (
                <Button className="w-full" disabled size="lg" variant="outline">
                  External Link Not Available
                </Button>
              )}

              {user?.role === "professional" && (
                <Button
                  onClick={() => router.push(`/create-activity?activity=${activity.id}`)}
                  variant="outline"
                  className="w-full border-red-300 text-red-700 hover:bg-red-50 dark:border-red-600 dark:text-red-300 dark:hover:bg-red-900/20"
                  size="lg"
                >
                  <Award className="mr-2 h-4 w-4" />
                  Log This Activity
                </Button>
              )}

              {user?.role === "provider" && activity.is_created_by_provider && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                  <div className="flex items-center text-red-700 dark:text-red-300">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">You created this activity</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
