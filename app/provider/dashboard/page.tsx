"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  AlertCircle,
  RefreshCcw,
  Plus,
  CheckCircle,
  Clock,
  XCircle,
  Activity,
  Search,
  Filter,
  ChevronDown,
  Check,
  Calendar,
  ExternalLink,
  MoreHorizontal,
  Eye,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import {
  getProviderActivities,
  getProviderStats,
  deleteProviderCPDActivity,
} from "@/lib/api/cpd-activities";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationEllipsis,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface ProviderActivity {
  id: string;
  title: string;
  description: string;
  provider: string;
  activity_type: string;
  activity_type_display: string;
  status: string;
  status_display: string;
  program_names: string[];
  recommended_profession_names: string[];
  start_datetime?: string;
  end_datetime?: string;
  default_points_per_hour: number;
  created_at: string;
  link?: string;
  is_created_by_provider: boolean;
}

interface ProviderStats {
  total_activities: number;
  pending_activities: number;
  approved_activities: number;
  rejected_activities: number;
}

export default function ProviderDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState<ProviderActivity[]>([]);
  const [filteredActivities, setFilteredActivities] = useState<ProviderActivity[]>([]);
  const [stats, setStats] = useState<ProviderStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date-desc");

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [activityToDelete, setActivityToDelete] = useState<ProviderActivity | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const itemsPerPage = 10; // Show more items since this is the main page

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch (e) {
      console.log("Error formatting date:", e);
      return "Invalid Date";
    }
  };

  const greeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return "Good morning";
    if (hours < 18) return "Good afternoon";
    return "Good evening";
  };

  // Fetch dashboard data
  const fetchDashboardData = useCallback(
    async (isRefresh = false) => {
      if (!isRefresh) {
        setLoading(true);
      }
      setError(null);

      try {
        const [activitiesResponse, statsResponse] = await Promise.all([
          getProviderActivities(),
          getProviderStats(),
        ]);

        if (activitiesResponse.status === "success" && activitiesResponse.data) {
          const mappedActivities: ProviderActivity[] = activitiesResponse.data.map(
            (activity) => ({
              id: activity.id,
              title: activity.title,
              description: activity.description || "",
              provider: activity.provider || "",
              activity_type: activity.activity_type,
              activity_type_display:
                activity.activity_type_display || activity.activity_type,
              status: activity.status,
              status_display: activity.status_display || activity.status,
              program_names: activity.program_names || [],
              recommended_profession_names: activity.recommended_profession_names || [],
              start_datetime: activity.start_datetime || undefined,
              end_datetime: activity.end_datetime || undefined,
              default_points_per_hour: activity.default_points_per_hour || 1,
              created_at: activity.created_at,
              link: activity.link || undefined,
              is_created_by_provider: activity.is_created_by_provider || false,
            })
          );
          setActivities(mappedActivities);
        } else {
          // Fallback to mock data
          const mockActivities: ProviderActivity[] = [
            {
              id: "activity_1",
              title: "Advanced Financial Planning Workshop",
              description:
                "Comprehensive workshop covering advanced financial planning strategies and methodologies.",
              provider:
                user?.first_name && user?.last_name
                  ? `${user.first_name} ${user.last_name}`
                  : "Provider",
              activity_type: "workshop",
              activity_type_display: "Workshop",
              status: "approved",
              status_display: "Approved",
              program_names: ["CPA Certification", "Financial Planning Certificate"],
              recommended_profession_names: [
                "Certified Public Accountant",
                "Financial Planner",
              ],
              start_datetime: "2024-07-15T10:00:00Z",
              end_datetime: "2024-07-15T16:00:00Z",
              default_points_per_hour: 1.5,
              created_at: "2024-06-15T10:30:00Z",
              link: "https://example.com/workshop",
              is_created_by_provider: true,
            },
            {
              id: "activity_2",
              title: "Digital Marketing for Professionals",
              description:
                "Learn the latest digital marketing techniques and tools for professional services.",
              provider:
                user?.first_name && user?.last_name
                  ? `${user.first_name} ${user.last_name}`
                  : "Provider",
              activity_type: "course",
              activity_type_display: "Course",
              status: "pending",
              status_display: "Pending Approval",
              program_names: ["Marketing Professional Program"],
              recommended_profession_names: ["Marketing Professional"],
              start_datetime: "2024-07-20T14:00:00Z",
              end_datetime: "2024-07-20T17:00:00Z",
              default_points_per_hour: 1.0,
              created_at: "2024-06-14T14:20:00Z",
              is_created_by_provider: true,
            },
            {
              id: "activity_3",
              title: "Ethics in Professional Practice",
              description:
                "Exploring ethical considerations and best practices in professional environments.",
              provider:
                user?.first_name && user?.last_name
                  ? `${user.first_name} ${user.last_name}`
                  : "Provider",
              activity_type: "seminar",
              activity_type_display: "Seminar",
              status: "rejected",
              status_display: "Rejected",
              program_names: ["Professional Ethics Certification"],
              recommended_profession_names: [
                "Certified Public Accountant",
                "Legal Professional",
              ],
              start_datetime: "2024-06-25T09:00:00Z",
              end_datetime: "2024-06-25T12:00:00Z",
              default_points_per_hour: 1.0,
              created_at: "2024-06-13T09:15:00Z",
              is_created_by_provider: true,
            },
          ];
          setActivities(mockActivities);
        }

        if (statsResponse.status === "success" && statsResponse.data) {
          setStats(statsResponse.data);
        } else {
          // Fallback to mock stats
          const mockStats: ProviderStats = {
            total_activities: 12,
            pending_activities: 3,
            approved_activities: 8,
            rejected_activities: 1,
          };
          setStats(mockStats);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        setError("Failed to load dashboard data. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Filter and sort activities
  useEffect(() => {
    let filtered = [...activities];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (activity) =>
          activity.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          activity.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          activity.provider.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((activity) => activity.status === statusFilter);
    }

    // Type filter
    if (typeFilter !== "all") {
      filtered = filtered.filter((activity) => activity.activity_type === typeFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "date-desc":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "date-asc":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case "title-asc":
          return a.title.localeCompare(b.title);
        case "title-desc":
          return b.title.localeCompare(a.title);
        case "status-asc":
          return a.status.localeCompare(b.status);
        case "status-desc":
          return b.status.localeCompare(a.status);
        default:
          return 0;
      }
    });

    setFilteredActivities(filtered);
    setTotalPages(Math.ceil(filtered.length / itemsPerPage));
    setCurrentPage(1);
  }, [activities, searchTerm, statusFilter, typeFilter, sortBy]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadgeVariant = (
    status: string
  ): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case "approved":
        return "default";
      case "pending":
        return "secondary";
      case "rejected":
        return "destructive";
      default:
        return "outline";
    }
  };

  const uniqueTypes = Array.from(new Set(activities.map((a) => a.activity_type)));

  const paginatedActivities = filteredActivities.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleDeleteActivity = async () => {
    if (!activityToDelete) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const result = await deleteProviderCPDActivity(activityToDelete.id);
      if (result.status === "success") {
        setDeleteDialogOpen(false);
        setActivityToDelete(null);
        // Refresh activities
        fetchDashboardData(true);
      } else {
        setDeleteError(result.error || "Failed to delete activity");
      }
    } catch {
      setDeleteError("An unexpected error occurred.");
    } finally {
      setIsDeleting(false);
    }
  };

  const renderActivitiesTable = (activities: ProviderActivity[]) => {
    if (activities.length === 0) {
      return (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <BookOpen className="w-6 h-6 text-gray-400" />
          </div>
          <h3 className="text-md font-semibold text-gray-900 mb-2">
            No Activities Found
          </h3>
          <p className="text-gray-600 mb-3 text-sm">
            {filteredActivities.length === 0 && activities.length > 0
              ? "No activities match your current filters."
              : "You haven't created any CPD activities yet."}
          </p>
          <Link href="/provider/create-activity">
            <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white">
              <Plus className="h-4 w-4 mr-2" />
              Create Activity
            </Button>
          </Link>
        </div>
      );
    }

    return (
      <>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg overflow-hidden shadow-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider align-middle">
                  Activity Title
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider align-middle">
                  Type
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider align-middle">
                  Points/Hour
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider align-middle">
                  Start Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider align-middle">
                  End Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider align-middle">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider align-middle">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {activities.map((activity) => (
                <tr
                  key={activity.id}
                  className="transition-colors duration-150 hover:bg-gray-50 group align-middle"
                >
                  <td className="px-6 py-4 align-middle">
                    <div className="text-sm font-medium text-gray-900 group-hover:text-red-600 transition-colors">
                      {activity.title}
                    </div>
                    <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                      {activity.description}
                    </div>
                    {activity.program_names.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {activity.program_names.slice(0, 2).map((program, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {program}
                          </Badge>
                        ))}
                        {activity.program_names.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{activity.program_names.length - 2} more
                          </Badge>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 align-middle whitespace-nowrap">
                    <Badge variant="secondary">{activity.activity_type_display}</Badge>
                  </td>
                  <td className="px-6 py-4 align-middle whitespace-nowrap text-sm text-gray-900 font-medium">
                    {activity.default_points_per_hour}
                  </td>
                  <td className="px-6 py-4 align-middle whitespace-nowrap text-sm text-gray-500">
                    {activity.start_datetime ? (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(activity.start_datetime)}
                      </div>
                    ) : (
                      <span className="text-gray-400">Not scheduled</span>
                    )}
                  </td>
                  <td className="px-6 py-4 align-middle whitespace-nowrap text-sm text-gray-500">
                    {activity.end_datetime ? (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(activity.end_datetime)}
                      </div>
                    ) : (
                      <span className="text-gray-400">Not scheduled</span>
                    )}
                  </td>
                  <td className="px-6 py-4 align-middle whitespace-nowrap">
                    <Badge variant={getStatusBadgeVariant(activity.status)}>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(activity.status)}
                        {activity.status_display}
                      </div>
                    </Badge>
                  </td>
                  <td className="px-6 py-4 align-middle whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      {activity.link && (
                        <a
                          href={activity.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 transition-colors"
                          title="View Activity"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                      {/* Actions Dropdown */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-5 w-5 text-gray-500" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              window.location.href = `/provider/activity-catalog/${activity.id}`;
                            }}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View
                          </DropdownMenuItem>
                          {activity.is_created_by_provider && (
                            <DropdownMenuItem
                              onClick={() => {
                                setActivityToDelete(activity);
                                setDeleteDialogOpen(true);
                              }}
                              className="text-red-600 focus:text-red-600"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Delete Confirm Dialog */}
        <Dialog
          open={deleteDialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              setDeleteDialogOpen(false);
              setActivityToDelete(null);
              setDeleteError(null);
            }
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Activity</DialogTitle>
            </DialogHeader>
            <div className="py-2">
              <p>
                Are you sure you want to delete{" "}
                <span className="font-semibold">{activityToDelete?.title}</span>? This
                action cannot be undone.
              </p>
              {deleteError && (
                <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                  {deleteError}
                </div>
              )}
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setDeleteDialogOpen(false);
                  setActivityToDelete(null);
                  setDeleteError(null);
                }}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                onClick={handleDeleteActivity}
                className="bg-red-600 hover:bg-red-700 text-white"
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  };

  const renderLoadingSkeleton = () => {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-16 w-full" />
        ))}
      </div>
    );
  };

  const renderPaginationItems = () => {
    const items = [];
    const maxDisplayedPages = 5;

    if (totalPages <= maxDisplayedPages) {
      for (let i = 1; i <= totalPages; i++) {
        items.push(
          <PaginationItem key={i}>
            <PaginationLink
              onClick={() => setCurrentPage(i)}
              isActive={currentPage === i}
            >
              {i}
            </PaginationLink>
          </PaginationItem>
        );
      }
    } else {
      // Show first page
      items.push(
        <PaginationItem key={1}>
          <PaginationLink onClick={() => setCurrentPage(1)} isActive={currentPage === 1}>
            1
          </PaginationLink>
        </PaginationItem>
      );

      // Show ellipsis if needed
      if (currentPage > 3) {
        items.push(<PaginationEllipsis key="ellipsis1" />);
      }

      // Show pages around current page
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        items.push(
          <PaginationItem key={i}>
            <PaginationLink
              onClick={() => setCurrentPage(i)}
              isActive={currentPage === i}
            >
              {i}
            </PaginationLink>
          </PaginationItem>
        );
      }

      // Show ellipsis if needed
      if (currentPage < totalPages - 2) {
        items.push(<PaginationEllipsis key="ellipsis2" />);
      }

      // Show last page
      items.push(
        <PaginationItem key={totalPages}>
          <PaginationLink
            onClick={() => setCurrentPage(totalPages)}
            isActive={currentPage === totalPages}
          >
            {totalPages}
          </PaginationLink>
        </PaginationItem>
      );
    }

    return items;
  };

  return (
    <section className="flex flex-col gap-4 p-4 min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-700 via-red-600 to-red-500 text-white rounded-xl">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl">
            <h1 className="text-4xl font-bold tracking-tight mb-4">
              {greeting()}, {user?.first_name || "Provider"}!
            </h1>
            <p className="text-xl opacity-90 max-w-3xl leading-relaxed mb-6">
              Welcome to your dashboard. Monitor your activity performance, track approval
              status, and manage your CPD Activities all in one place. Create impactful
              learning experiences that help professionals advance their careers.
            </p>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-medium">Dashboard Loading Error</p>
                  <p className="text-sm">{error}</p>
                </div>
                <Button
                  onClick={() => fetchDashboardData(true)}
                  size="sm"
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  <RefreshCcw className="h-4 w-4 mr-2" />
                  Retry
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-4">
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Activities */}
          <div className="bg-white rounded-xl shadow-md p-6 border-t-4 border-blue-500 hover:shadow-lg transition-all duration-300 group">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-500 text-sm mb-1">Total Activities</p>
                <h3 className="text-2xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {stats?.total_activities ?? 0}
                </h3>
                <p className="text-sm text-gray-600 mt-1">All your created activities</p>
              </div>
              <BookOpen className="h-10 w-10 text-blue-400 group-hover:text-blue-500 transition-colors" />
            </div>
          </div>

          {/* Pending Approval */}
          <div className="bg-white rounded-xl shadow-md p-6 border-t-4 border-yellow-500 hover:shadow-lg transition-all duration-300 group">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-500 text-sm mb-1">Pending Approval</p>
                <h3 className="text-2xl font-bold text-gray-900 group-hover:text-yellow-600 transition-colors">
                  {stats?.pending_activities ?? 0}
                </h3>
                <p className="text-sm text-gray-600 mt-1">Awaiting admin review</p>
              </div>
              <Clock className="h-10 w-10 text-yellow-400 group-hover:text-yellow-500 transition-colors" />
            </div>
          </div>

          {/* Approved */}
          <div className="bg-white rounded-xl shadow-md p-6 border-t-4 border-green-500 hover:shadow-lg transition-all duration-300 group">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-500 text-sm mb-1">Approved</p>
                <h3 className="text-2xl font-bold text-gray-900 group-hover:text-green-600 transition-colors">
                  {stats?.approved_activities ?? 0}
                </h3>
                <p className="text-sm text-gray-600 mt-1">Live in catalog</p>
              </div>
              <CheckCircle className="h-10 w-10 text-green-400 group-hover:text-green-500 transition-colors" />
            </div>
          </div>

          {/* Rejected */}
          <div className="bg-white rounded-xl shadow-md p-6 border-t-4 border-red-500 hover:shadow-lg transition-all duration-300 group">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-500 text-sm mb-1">Rejected</p>
                <h3 className="text-2xl font-bold text-gray-900 group-hover:text-red-600 transition-colors">
                  {stats?.rejected_activities ?? 0}
                </h3>
                <p className="text-sm text-gray-600 mt-1">Need revision</p>
              </div>
              <XCircle className="h-10 w-10 text-red-400 group-hover:text-red-500 transition-colors" />
            </div>
          </div>
        </div>

        {/* Search and Filter Controls */}
        {!loading && activities.length > 0 && (
          <div className="mb-8">
            <div className="flex gap-4">
              <div className="flex-1 max-w-md">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                  <Input
                    type="search"
                    placeholder="Search by title, description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white border-gray-300 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
              </div>

              {/* Filter Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-auto justify-between min-w-[120px] border-gray-300 text-gray-900 focus:ring-red-500 focus:border-red-500"
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    Filters
                    {(statusFilter !== "all" || typeFilter !== "all") && (
                      <span className="ml-2 bg-red-100 text-red-800 text-xs rounded-full px-2 py-0.5">
                        {[
                          statusFilter !== "all" ? 1 : 0,
                          typeFilter !== "all" ? 1 : 0,
                        ].reduce((a, b) => a + b, 0)}
                      </span>
                    )}
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-64" align="end">
                  {/* Status Filter */}
                  <DropdownMenuLabel>Status</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => setStatusFilter("all")}>
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        statusFilter === "all" ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    All Statuses
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("approved")}>
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        statusFilter === "approved" ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    Approved
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("pending")}>
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        statusFilter === "pending" ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    Pending
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("rejected")}>
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        statusFilter === "rejected" ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    Rejected
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  {/* Type Filter */}
                  <DropdownMenuLabel>Activity Type</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => setTypeFilter("all")}>
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        typeFilter === "all" ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    All Types
                  </DropdownMenuItem>
                  {uniqueTypes.map((type) => (
                    <DropdownMenuItem key={type} onClick={() => setTypeFilter(type)}>
                      <Check
                        className={`mr-2 h-4 w-4 ${
                          typeFilter === type ? "opacity-100" : "opacity-0"
                        }`}
                      />
                      {type.charAt(0).toUpperCase() + type.slice(1).replace("_", " ")}
                    </DropdownMenuItem>
                  ))}

                  {/* Clear All Filters */}
                  {(statusFilter !== "all" || typeFilter !== "all") && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => {
                          setStatusFilter("all");
                          setTypeFilter("all");
                        }}
                        className="text-red-600 focus:text-red-600"
                      >
                        Clear All Filters
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Sort Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-auto justify-between min-w-[120px] border-gray-300 text-gray-900 focus:ring-red-500 focus:border-red-500"
                  >
                    Sort
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48" align="end">
                  <DropdownMenuItem onClick={() => setSortBy("date-desc")}>
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        sortBy === "date-desc" ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    Newest First
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSortBy("date-asc")}>
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        sortBy === "date-asc" ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    Oldest First
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSortBy("title-asc")}>
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        sortBy === "title-asc" ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    Title A-Z
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSortBy("title-desc")}>
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        sortBy === "title-desc" ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    Title Z-A
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSortBy("status-asc")}>
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        sortBy === "status-asc" ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    Status A-Z
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Create Activity Button */}
              <Link href="/provider/create-activity" className="ml-auto">
                <Button className="bg-red-600 hover:bg-red-700 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Activity
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="space-y-8">
          {/* Welcome message for new providers */}
          {!loading && activities.length === 0 && (
            <div className="min-h-[300px] flex items-center justify-center">
              <div className="rounded-xl p-8 text-center">
                <div className="max-w-xl mx-auto">
                  <BookOpen className="h-20 w-20 text-red-500 mx-auto mb-5" />
                  <h3 className="text-3xl font-bold text-gray-900 mb-3">
                    Welcome to CPD Auto Provider!
                  </h3>
                  <p className="text-base text-gray-600 mb-6 leading-relaxed">
                    Start your journey as a CPD activity provider by creating your first
                    activity. Once created, you can manage and track your activities here.
                    Help professionals advance their careers with your learning
                    experiences.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                      href="/provider/create-activity"
                      className="inline-flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-700 transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      Create Activity
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* My Activities Management */}
          {!loading && activities.length > 0 && (
            <Card className="bg-white shadow-md border-0">
              <CardHeader className="border-b bg-gray-50/50">
                <div>
                  <CardTitle className="text-xl">My Activities</CardTitle>
                  <CardDescription>
                    Manage your CPD activities and track their approval status
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {/* Activities Table or Loading */}
                {loading
                  ? renderLoadingSkeleton()
                  : renderActivitiesTable(paginatedActivities)}

                {/* Pagination */}
                {!loading && filteredActivities.length > itemsPerPage && (
                  <div className="mt-8">
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious
                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                            aria-disabled={currentPage === 1}
                            className={
                              currentPage === 1 ? "opacity-50 pointer-events-none" : ""
                            }
                          />
                        </PaginationItem>
                        {renderPaginationItems()}
                        <PaginationItem>
                          <PaginationNext
                            onClick={() =>
                              setCurrentPage(Math.min(totalPages, currentPage + 1))
                            }
                            aria-disabled={currentPage === totalPages}
                            className={
                              currentPage === totalPages
                                ? "opacity-50 pointer-events-none"
                                : ""
                            }
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}
