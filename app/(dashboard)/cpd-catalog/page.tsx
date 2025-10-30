"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getEnhancedCpdActivities } from "@/lib/api/cpd-activities";
import { CpdActivity } from "@/lib/types";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ActivityGridSkeleton } from "@/components/ui/activity-skeleton";
import {
  Search,
  Tag,
  Users,
  CalendarDays,
  Info,
  ImageIcon,
  Award,
  Filter,
  ChevronDown,
  Check,
  X,
  Eye,
  Target,
  UserCheck,
} from "lucide-react";

export default function CpdCatalogPage() {
  // State for storing activities data
  const [recommendedActivities, setRecommendedActivities] = useState<CpdActivity[]>([]);
  const [otherActivities, setOtherActivities] = useState<CpdActivity[]>([]);
  const [allActivities, setAllActivities] = useState<CpdActivity[]>([]);

  // State for user information
  const [userProfession, setUserProfession] = useState<string | null>(null);

  // State for UI control
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State for filtering and search
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string | "all">("all");
  const [filterProvider, setFilterProvider] = useState("");
  const [filterProfession, setFilterProfession] = useState("");

  // Store original data for client-side filtering
  // We keep original data separate so we can filter without losing the original dataset
  const [originalRecommendedActivities, setOriginalRecommendedActivities] = useState<
    CpdActivity[]
  >([]);
  const [originalOtherActivities, setOriginalOtherActivities] = useState<CpdActivity[]>(
    []
  );
  const [originalAllActivities, setOriginalAllActivities] = useState<CpdActivity[]>([]);

  // Derived values for filter options - these are computed from the original data
  const availableActivityTypes = useMemo(() => {
    const types = new Set(
      originalAllActivities.map((activity) => activity.activity_type).filter(Boolean)
    );
    return ["all", ...Array.from(types)];
  }, [originalAllActivities]);

  const availableProviders = useMemo(() => {
    const providers = new Set(
      originalAllActivities.map((activity) => activity.provider).filter(Boolean)
    );
    return Array.from(providers).sort();
  }, [originalAllActivities]);

  // Get all unique professions from activities for filtering
  const availableProfessions = useMemo(() => {
    const professions = new Set<string>();
    originalAllActivities.forEach((activity) => {
      if (activity.recommended_profession_names) {
        activity.recommended_profession_names.forEach((profession) => {
          professions.add(profession);
        });
      }
    });
    return Array.from(professions).sort();
  }, [originalAllActivities]);

  /**
   * Fetch activities from the API
   * This function handles different response formats based on user role
   */
  const fetchActivities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch all activities without any filters
      const response = await getEnhancedCpdActivities({});

      if (response.status === "success" && response.data) {
        // Handle different response formats based on user role
        if (
          response.data.recommended !== undefined &&
          response.data.other !== undefined
        ) {
          // Professional user - has recommended and other arrays
          setOriginalRecommendedActivities(response.data.recommended);
          setOriginalOtherActivities(response.data.other);
          setOriginalAllActivities([
            ...response.data.recommended,
            ...response.data.other,
          ]);
          setUserProfession(response.data.user_profession || null);
        } else if (response.data.activities) {
          // Provider or admin user - has activities array
          setOriginalAllActivities(response.data.activities);
          setOriginalRecommendedActivities([]);
          setOriginalOtherActivities([]);
          setUserProfession(null);
        }
      } else {
        setError("Failed to load CPD activities.");
        setOriginalRecommendedActivities([]);
        setOriginalOtherActivities([]);
        setOriginalAllActivities([]);
      }
    } catch (err) {
      setError("An error occurred while fetching CPD activities.");
      setOriginalRecommendedActivities([]);
      setOriginalOtherActivities([]);
      setOriginalAllActivities([]);
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch activities on component mount
  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  /**
   * Client-side filtering effect
   * This applies all filters (search, type, provider, profession) to the original data
   * and updates the displayed activities accordingly
   */
  useEffect(() => {
    const applyFilters = (activities: CpdActivity[]) => {
      let filtered = [...activities];

      // Apply search filter - search across title, provider, description, activity type, and professions
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        filtered = filtered.filter(
          (activity) =>
            activity.title.toLowerCase().includes(searchLower) ||
            (activity.provider &&
              activity.provider.toLowerCase().includes(searchLower)) ||
            (activity.description &&
              activity.description.toLowerCase().includes(searchLower)) ||
            (activity.activity_type_display &&
              activity.activity_type_display.toLowerCase().includes(searchLower)) ||
            (activity.recommended_profession_names &&
              activity.recommended_profession_names.some((profession) =>
                profession.toLowerCase().includes(searchLower)
              ))
        );
      }

      // Apply activity type filter
      if (filterType !== "all") {
        filtered = filtered.filter((activity) => activity.activity_type === filterType);
      }

      // Apply provider filter
      if (filterProvider) {
        filtered = filtered.filter((activity) => activity.provider === filterProvider);
      }

      // Apply profession filter
      if (filterProfession) {
        filtered = filtered.filter(
          (activity) =>
            activity.recommended_profession_names &&
            activity.recommended_profession_names.includes(filterProfession)
        );
      }

      return filtered;
    };

    // Apply filters to each category
    setRecommendedActivities(applyFilters(originalRecommendedActivities));
    setOtherActivities(applyFilters(originalOtherActivities));
    setAllActivities(applyFilters(originalAllActivities));
  }, [
    searchTerm,
    filterType,
    filterProvider,
    filterProfession,
    originalRecommendedActivities,
    originalOtherActivities,
    originalAllActivities,
  ]);

  // Use filtered results for display
  const displayRecommended = recommendedActivities;
  const displayOther = otherActivities;
  const displayAll = allActivities;

  // Loading state
  if (loading) {
    return (
      <div className="pb-12">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-700 via-red-600 to-red-500 text-white rounded-xl mb-8">
          <div className="container mx-auto px-4 py-12">
            <div className="max-w-4xl">
              <h1 className="text-4xl font-bold mb-4 tracking-tight">
                CPD Activity Catalog
              </h1>
              <p className="text-xl opacity-90 max-w-2xl leading-relaxed">
                Browse and discover our extensive catalog of Continuing Professional
                Development activities, designed to help you enhance your skills and meet
                your professional requirements.
              </p>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 md:px-6">
          {/* Filters skeleton */}
          <div className="mb-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="relative">
                  <div className="h-10 rounded-md animate-pulse pl-10 border border-gray-200 dark:border-gray-700" />
                  <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                </div>
              </div>
              <div className="w-32 h-10 rounded-md animate-pulse border border-gray-200 dark:border-gray-700" />
            </div>
          </div>

          {/* Activity Grid Skeleton */}
          <ActivityGridSkeleton count={6} />
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container mx-auto py-8 px-4 md:px-6">
        <Alert variant="destructive" className="bg-red-50 border-red-200 text-red-700">
          <Info className="h-5 w-5 text-red-500" />
          <AlertTitle className="font-semibold">Error Loading Activities</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  // Main content
  return (
    <section className="flex flex-col gap-4 p-4 min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-red-700 via-red-600 to-red-500 text-white rounded-xl mb-8">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl">
            <h1 className="text-4xl font-bold mb-4 tracking-tight">
              CPD Activity Catalog
            </h1>
            <p className="text-xl opacity-90 max-w-2xl leading-relaxed">
              Browse and discover our extensive catalog of Continuing Professional
              Development activities, designed to help you enhance your skills and meet
              your professional requirements.
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6">
        {/* Search and Filter Controls */}
        <div className="mb-8">
          <div className="flex gap-4">
            {/* Search Input */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search by title, provider, profession..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white border-gray-300 dark:border-gray-600 focus:ring-red-500 focus:border-red-500"
                />
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
              </div>
            </div>

            {/* Filter Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="w-auto justify-between min-w-[120px] border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-50 focus:ring-red-500 focus:border-red-500"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                  {/* Show filter count badge */}
                  {(filterType !== "all" || filterProvider || filterProfession) && (
                    <span className="ml-2 bg-red-100 text-red-800 text-xs rounded-full px-2 py-0.5">
                      {[
                        filterType !== "all" ? 1 : 0,
                        filterProvider ? 1 : 0,
                        filterProfession ? 1 : 0,
                      ].reduce((a, b) => a + b, 0)}
                    </span>
                  )}
                  <ChevronDown className="h-4 w-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64" align="end">
                {/* Activity Type Filter Section */}
                <DropdownMenuLabel>Activity Type</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setFilterType("all")}>
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      filterType === "all" ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  All Types
                </DropdownMenuItem>
                {availableActivityTypes
                  .filter((type) => type !== "all")
                  .map((type) => (
                    <DropdownMenuItem key={type} onClick={() => setFilterType(type)}>
                      <Check
                        className={`mr-2 h-4 w-4 ${
                          filterType === type ? "opacity-100" : "opacity-0"
                        }`}
                      />
                      {type.charAt(0).toUpperCase() + type.slice(1).replace(/_/g, " ")}
                    </DropdownMenuItem>
                  ))}

                <DropdownMenuSeparator />

                {/* Provider Filter Section */}
                <DropdownMenuLabel>Provider</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setFilterProvider("")}>
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      !filterProvider ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  All Providers
                </DropdownMenuItem>
                {availableProviders.map((provider) => (
                  <DropdownMenuItem
                    key={provider}
                    onClick={() => setFilterProvider(provider || "")}
                  >
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        filterProvider === provider ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    {provider}
                  </DropdownMenuItem>
                ))}

                <DropdownMenuSeparator />

                {/* Profession Filter Section */}
                <DropdownMenuLabel>Profession</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setFilterProfession("")}>
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      !filterProfession ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  All Professions
                </DropdownMenuItem>
                {availableProfessions.map((profession) => (
                  <DropdownMenuItem
                    key={profession}
                    onClick={() => setFilterProfession(profession)}
                  >
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        filterProfession === profession ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    {profession}
                  </DropdownMenuItem>
                ))}

                {/* Clear All Filters */}
                {(filterType !== "all" || filterProvider || filterProfession) && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => {
                        setFilterType("all");
                        setFilterProvider("");
                        setFilterProfession("");
                      }}
                      className="cursor-pointer text-red-600"
                    >
                      <X className="mr-2 h-4 w-4" />
                      Clear all filters
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Recommended Activities Section (for professional users) */}
        {userProfession && displayRecommended.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center mb-4">
              <Award className="h-6 w-6 text-red-600 mr-2" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50">
                Recommended for {userProfession}
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayRecommended.map((activity) => (
                <ActivityCard key={activity.id} activity={activity} />
              ))}
            </div>
          </div>
        )}

        {/* Other Activities Section (for professional users) */}
        {displayOther.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center mb-4">
              <Tag className="h-6 w-6 text-gray-600 mr-2" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50">
                Other Activities
              </h2>
              <Badge variant="outline" className="ml-3">
                {displayOther.length} activities
              </Badge>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayOther.map((activity) => (
                <ActivityCard key={activity.id} activity={activity} />
              ))}
            </div>
          </div>
        )}

        {/* All Activities Section (for providers/admins) */}
        {!userProfession && displayAll.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 mt-8">
            {displayAll.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
          </div>
        )}

        {/* No activities found state */}
        {displayAll.length === 0 && (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-md mt-8">
            <Search className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
            <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-gray-50">
              No Activities Found
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

const formatRecommendedProfessions = (
  professions: string[] | undefined,
  maxDisplay = 3
): string => {
  if (!professions || professions.length === 0) {
    return "";
  }

  if (professions.length <= maxDisplay) {
    return professions.join(", ");
  }

  const displayed = professions.slice(0, maxDisplay).join(", ");
  const remaining = professions.length - maxDisplay;
  return `${displayed} +${remaining} more`;
};

function ActivityCard({ activity }: { activity: CpdActivity }) {
  // Format date in a more readable way (e.g., "June 23, 2025")
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Format recommended professions for display
  const formattedProfessions = formatRecommendedProfessions(
    activity.recommended_profession_names
  );

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 rounded-lg overflow-hidden flex flex-col">
      {/* Activity Thumbnail Section */}
      {activity.thumbnail ? (
        <div className="h-36 w-full overflow-hidden bg-gray-200">
          <Image
            src={activity.thumbnail}
            alt={activity.title}
            width={400}
            height={144}
            className="h-full w-full object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = "none";
            }}
          />
        </div>
      ) : (
        <div className="h-36 w-full overflow-hidden bg-gray-100 flex items-center justify-center">
          <ImageIcon className="h-10 w-10 text-gray-400" />
        </div>
      )}

      {/* Activity Content Section */}
      <div className="p-6 py-2 flex flex-col flex-grow">
        {/* Header with Activity Type Badge and Title */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-1.5 mb-3">
            {activity.activity_type_display && (
              <Badge
                variant="outline"
                className="border-red-500 text-red-600 bg-red-50 font-medium text-xs px-2"
              >
                <Tag className="mr-1 h-3 w-3" />
                {activity.activity_type_display}
              </Badge>
            )}
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-1 leading-tight line-clamp-2">
            {activity.title}
          </h3>
          {activity.provider && (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Users className="h-4 w-4" />
              <span>{activity.provider}</span>
            </div>
          )}
        </div>

        {/* Activity Description */}
        {activity.description && (
          <p className="text-gray-700 text-sm mb-6 line-clamp-3 leading-relaxed">
            {activity.description}
          </p>
        )}

        {/* Activity Details (Points, Dates) */}
        {(activity.start_datetime || activity.default_points_per_hour) && (
          <div className="space-y-3 mb-6 text-sm flex-grow">
            {activity.default_points_per_hour && (
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-gray-600" />
                <span className="text-gray-600">
                  Points:{" "}
                  <span className="font-medium text-gray-700">
                    {activity.default_points_per_hour} per hour
                  </span>
                </span>
              </div>
            )}
            {activity.start_datetime && (
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-gray-600" />
                <span className="text-gray-600">
                  Start:{" "}
                  <span className="font-medium text-gray-700">
                    {formatDate(activity.start_datetime)}
                  </span>
                </span>
              </div>
            )}
            {activity.end_datetime && (
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-gray-600" />
                <span className="text-gray-600">
                  End:{" "}
                  <span className="font-medium text-gray-700">
                    {formatDate(activity.end_datetime)}
                  </span>
                </span>
              </div>
            )}
          </div>
        )}

        {/* Recommended Professions Section */}
        {formattedProfessions && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <UserCheck className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-gray-700">Recommended for:</span>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              {formattedProfessions}
            </p>
          </div>
        )}

        {/* Action Button */}
        <div className="mt-auto pt-4 border-t border-gray-100">
          <Link href={`/cpd-catalog/${activity.id}`} className="block">
            <Button className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-3">
              <Eye className="h-5 w-5" />
              View Details
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}
