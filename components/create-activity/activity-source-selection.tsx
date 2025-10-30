import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  Plus,
  Search,
  ChevronRight,
  ChevronDown,
  Check,
  Calendar,
  AlertTriangle,
  Filter,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import type { CpdActivity } from "@/lib/types/cpd-activities";
import { getActivityTypeLabel } from "@/lib/constants/activity-types";

type ActivitySourceType = "catalog" | "manual";

interface ActivitySourceSelectionProps {
  onSourceSelect: (source: ActivitySourceType) => void;
  onActivitySelect: (activity: CpdActivity) => void;
  catalogActivities: CpdActivity[];
  isLoadingActivities: boolean;
}

export function ActivitySourceSelection({
  onSourceSelect,
  onActivitySelect,
  catalogActivities,
  isLoadingActivities,
}: ActivitySourceSelectionProps) {
  const [showCatalog, setShowCatalog] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterProvider, setFilterProvider] = useState("");
  const [filterType, setFilterType] = useState("");
  const [showFutureActivities, setShowFutureActivities] = useState(false);

  // Filter catalog activities based on search and filters
  const filteredActivities = catalogActivities.filter((activity) => {
    const matchesSearch =
      activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      activity.provider?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesProvider = !filterProvider || activity.provider === filterProvider;
    const matchesType = !filterType || activity.activity_type === filterType;

    // Only show activities that can be completed (have started or ended)
    // Unless user explicitly wants to see future activities
    const canBeCompleted = (() => {
      if (showFutureActivities) return true; // Show all if user opts in

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // If activity has a start date, it must have started
      if (activity.start_datetime) {
        const startDate = new Date(activity.start_datetime);
        startDate.setHours(0, 0, 0, 0);
        return startDate <= today;
      }

      // If no start date, assume it can be completed
      return true;
    })();

    return matchesSearch && matchesProvider && matchesType && canBeCompleted;
  });

  // Get unique providers and types for filters
  const uniqueProviders = [
    ...new Set(catalogActivities.map((a) => a.provider).filter(Boolean)),
  ] as string[];
  const uniqueTypes = [...new Set(catalogActivities.map((a) => a.activity_type))];

  // Helper function to check if an activity is in the future
  const isActivityInFuture = (activity: CpdActivity) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (activity.start_datetime) {
      const startDate = new Date(activity.start_datetime);
      startDate.setHours(0, 0, 0, 0);
      return startDate > today;
    }

    return false;
  };

  if (showCatalog) {
    return (
      <div className="space-y-6 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Select CPD Activity</h2>
            <p className="text-muted-foreground">
              Choose from our catalog of approved professional development activities
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowCatalog(false)}
            className="ml-auto"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search activities by title or provider"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Single Filter Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="w-auto justify-between min-w-[120px]"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                  {(filterProvider || filterType) && (
                    <span className="ml-2 bg-red-100 text-red-800 text-xs rounded-full px-2 py-0.5">
                      {[filterProvider, filterType].filter(Boolean).length}
                    </span>
                  )}
                  <ChevronDown className="h-4 w-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64" align="end">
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
                {uniqueProviders.map((provider) => (
                  <DropdownMenuItem
                    key={provider}
                    onClick={() => setFilterProvider(provider)}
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

                {/* Activity Type Filter Section */}
                <DropdownMenuLabel>Activity Type</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setFilterType("")}>
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      !filterType ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  All Types
                </DropdownMenuItem>
                {uniqueTypes.map((type) => (
                  <DropdownMenuItem key={type} onClick={() => setFilterType(type)}>
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        filterType === type ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    {getActivityTypeLabel(type)}
                  </DropdownMenuItem>
                ))}

                <DropdownMenuSeparator />

                {/* Future Activities Toggle */}
                <DropdownMenuItem
                  onClick={() => setShowFutureActivities(!showFutureActivities)}
                  className="cursor-pointer"
                >
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      showFutureActivities ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  Show future activities
                </DropdownMenuItem>

                {/* Clear All Filters */}
                {(filterProvider || filterType || showFutureActivities) && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => {
                        setFilterProvider("");
                        setFilterType("");
                        setShowFutureActivities(false);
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

          {/* Warning message when showing future activities */}
          {showFutureActivities && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <p className="text-sm text-amber-700">
                Future activities shown. You can only log completion during or after the
                activity period.
              </p>
            </div>
          )}
        </div>

        {/* Activities List */}
        <div className="border rounded-lg overflow-hidden bg-white">
          {isLoadingActivities ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full"></div>
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-lg font-medium mb-1">No activities found</p>
              <p className="text-sm">Try adjusting your search criteria or filters</p>
            </div>
          ) : (
            <div className="overflow-y-auto">
              {filteredActivities.map((activity) => {
                const isFuture = isActivityInFuture(activity);
                return (
                  <div
                    key={activity.id}
                    className={`cursor-pointer hover:bg-gray-50 transition-colors border-b last:border-b-0 p-5 ${
                      isFuture ? "bg-blue-50 hover:bg-blue-100" : ""
                    }`}
                    onClick={() => onActivitySelect(activity)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1 pr-4">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold text-lg text-gray-900">
                            {activity.title}
                          </h4>
                          {isFuture && (
                            <Badge
                              variant="outline"
                              className="text-blue-600 border-blue-200"
                            >
                              <Calendar className="w-3 h-3 mr-1" />
                              Future
                            </Badge>
                          )}
                        </div>
                        {activity.description && (
                          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                            {activity.description}
                          </p>
                        )}
                        <div className="flex items-center flex-wrap gap-x-4 gap-y-2">
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                              Provider:
                            </span>
                            <span className="text-sm font-medium text-gray-700">
                              {activity.provider}
                            </span>
                          </div>
                          <Badge variant="secondary" className="text-xs">
                            {activity.activity_type_display || activity.activity_type}
                          </Badge>
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                              Points:
                            </span>
                            <span className="text-sm font-semibold text-green-600">
                              {activity.default_points_per_hour}/hour
                            </span>
                          </div>
                          {(activity.start_datetime || activity.end_datetime) && (
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">
                                {activity.start_datetime &&
                                  new Date(activity.start_datetime).toLocaleDateString()}
                                {activity.start_datetime &&
                                  activity.end_datetime &&
                                  " - "}
                                {activity.end_datetime &&
                                  new Date(activity.end_datetime).toLocaleDateString()}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold mb-2">Add a Completed CPD Activity</h2>
        <p className="text-muted-foreground">
          You can select from our catalog or enter the details manually.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card
          className="cursor-pointer border-2 border-dashed hover:border-red-500 hover:bg-red-50 transition-all"
          onClick={() => setShowCatalog(true)}
        >
          <CardContent className="flex flex-col items-center text-center p-6">
            <BookOpen className="w-12 h-12 text-red-500 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Select from Catalog</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Browse our catalog of pre-approved activities. Selecting an activity will
              pre-fill the details for you, saving time.
            </p>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer border-2 border-dashed hover:border-red-500 hover:bg-red-50 transition-all"
          onClick={() => onSourceSelect("manual")}
        >
          <CardContent className="flex flex-col items-center text-center p-6">
            <Plus className="w-12 h-12 text-red-500 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Enter Manually</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Can&apos;t find your activity in the catalog? No problem. Add it by entering
              the details yourself.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
