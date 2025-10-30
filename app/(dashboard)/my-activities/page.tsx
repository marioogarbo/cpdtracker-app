"use client";

import * as React from "react";
import type { CPDLogbookEntry } from "@/lib/types";
import {
  Search,
  PlusCircle,
  RefreshCcw,
  AlertCircle,
  ListChecks,
  Filter,
  ChevronDown,
  Check,
  MoreHorizontal,
  Edit,
  Trash2,
} from "lucide-react";
import { getUserCpdLogEntries, deleteCpdLogEntry } from "@/lib/api/cpd-logentries";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationEllipsis,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function MyActivitiesPage() {
  const router = useRouter();
  const [logEntries, setLogEntries] = React.useState<CPDLogbookEntry[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [filterCategory, setFilterCategory] = React.useState<string>("all");
  const [filterProgram, setFilterProgram] = React.useState<string>("all");
  const [filteredLogEntries, setFilteredLogEntries] = React.useState<CPDLogbookEntry[]>(
    []
  );
  const [totalHours, setTotalHours] = React.useState<number>(0);
  const [totalActivitiesCount, setTotalActivitiesCount] = React.useState<number>(0);
  const [availablePrograms, setAvailablePrograms] = React.useState<string[]>([]);
  const [availableCategories, setAvailableCategories] = React.useState<string[]>([]);
  const [filterCPDCategory, setFilterCPDCategory] = React.useState<string>("all");
  const [sortBy, setSortBy] = React.useState<string>("date-desc");
  const [availableCPDCategories, setAvailableCPDCategories] = React.useState<string[]>(
    []
  );

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [entryToDelete, setEntryToDelete] = React.useState<CPDLogbookEntry | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const itemsPerPage = 9;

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

  const formatActivityTitle = (entry: CPDLogbookEntry) => {
    // For manual entries, show the actual title if available, otherwise fallback
    if (entry.activity_details.is_manual) {
      // If we have a proper title that's not the generic "Manual Entry" format
      if (
        entry.activity_details.title &&
        !entry.activity_details.title.startsWith("Manual Entry -")
      ) {
        return entry.activity_details.title;
      }
      // Otherwise, create a more descriptive title
      return `${entry.activity_type_display} Activity`;
    }
    // For catalog entries, just return the title
    return entry.activity_details.title;
  };

  const hasArchivedPrograms = (entry: CPDLogbookEntry) => {
    return entry.program_details.some(
      (detail) => detail.enrollment_info.status === "archived"
    );
  };

  const isEditableActivity = (entry: CPDLogbookEntry) => {
    // Activity is editable if all associated programs are not archived
    return !hasArchivedPrograms(entry);
  };

  const renderActivitiesTable = (entries: CPDLogbookEntry[]) => {
    if (entries.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ListChecks className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Activities Found
          </h3>
          <p className="text-gray-600 mb-4">No activities match your current filters.</p>
          <Link
            href="/create-activity"
            className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
          >
            Log New Activity
          </Link>
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg overflow-hidden shadow-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Source
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Hours
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Points
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Programs
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Completed
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {entries.map((entry) => (
              <tr
                key={entry.id}
                className="transition-colors duration-150 hover:bg-gray-50 group"
              >
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900 group-hover:text-red-600 transition-colors">
                    {formatActivityTitle(entry)}
                  </div>
                  {entry.activity_details.provider && (
                    <div className="text-xs text-gray-500">
                      Provider: {entry.activity_details.provider}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Badge variant="secondary">
                    {entry.activity_details.is_manual ? "Manual Entry" : "CPD Catalog"}
                  </Badge>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-xs text-gray-500 mt-1">
                    {entry.activity_type_display}
                  </div>
                </td>

                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {entry.hours_spent.toFixed(1)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {entry.total_points_earned.toFixed(1)}
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-500">
                    {entry.program_details.length === 1 ? (
                      <div className="space-y-1">
                        <div className="text-xs font-medium text-gray-900">
                          {entry.program_details[0].enrollment_info.program_name}
                          {entry.program_details[0].enrollment_info.status ===
                            "archived" && (
                            <span className="text-orange-600 ml-2">(Archived)</span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="text-xs font-medium text-gray-900">
                          {entry.program_details.length} programs
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {entry.program_details.map((detail, idx) => (
                            <div key={idx} className="flex items-center gap-1">
                              <span className="text-xs text-gray-600">
                                {detail.enrollment_info.program_name}
                                {detail.enrollment_info.status === "archived" && (
                                  <span className="text-orange-600 ml-1">(Archived)</span>
                                )}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(entry.completed_at)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {isEditableActivity(entry) ? (
                        <DropdownMenuItem
                          onClick={() => router.push(`/my-activities/edit/${entry.id}`)}
                          className="cursor-pointer"
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Activity
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem disabled className="cursor-not-allowed">
                          <Edit className="mr-2 h-4 w-4 opacity-50" />
                          <span className="text-gray-400">
                            Edit Activity
                            <span className="block text-xs">
                              (Cannot edit - archived program)
                            </span>
                          </span>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => openDeleteDialog(entry)}
                        className="cursor-pointer text-red-600 focus:text-red-600"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete Activity
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderLoadingSkeleton = () => {
    return (
      <div className="space-y-4">
        {Array.from({ length: 9 }).map((_, index) => (
          <Skeleton key={index} className="h-16 w-full" />
        ))}
      </div>
    );
  };

  const refreshData = async () => {
    setLoading(true);
    setError(null);
    try {
      const logEntriesResponse = await getUserCpdLogEntries();

      if (logEntriesResponse.status === "success" && logEntriesResponse.data) {
        const { logbook_entries } = logEntriesResponse.data;

        setLogEntries(logbook_entries);
        setFilteredLogEntries(logbook_entries);

        // Calculate total hours from all entries
        const totalHoursAll = logbook_entries.reduce(
          (sum, entry) => sum + entry.hours_spent,
          0
        );
        setTotalHours(totalHoursAll);
        setTotalActivitiesCount(logbook_entries.length);

        // Extract unique programs for filter
        const programs = new Set<string>();
        const categories = new Set<string>();
        const cpdCategories = new Set<string>();

        logbook_entries.forEach((entry) => {
          if (entry.activity_details.activity_type) {
            categories.add(entry.activity_details.activity_type);
          }
          entry.program_details.forEach((detail) => {
            programs.add(detail.enrollment_info.program_name);
            if (detail.applied_criteria_info?.category_name) {
              cpdCategories.add(detail.applied_criteria_info.category_name);
            }
          });
        });

        setAvailablePrograms(Array.from(programs).sort());
        setAvailableCategories(Array.from(categories).sort());
        setAvailableCPDCategories(Array.from(cpdCategories).sort());

        setTotalPages(Math.ceil(logbook_entries.length / itemsPerPage));
      } else {
        setError(
          "Unable to load your CPD activities. This might be a temporary issue with our servers."
        );
      }
    } catch (err) {
      console.log("Error fetching data:", err);
      setError(
        "Failed to connect to the server. Please check your internet connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    refreshData();
  }, [itemsPerPage]);

  React.useEffect(() => {
    // Apply filters and search to log entries
    let filtered = [...logEntries];

    // Apply category filter
    if (filterCategory !== "all") {
      filtered = filtered.filter(
        (entry) => entry.activity_details.activity_type === filterCategory
      );
    }

    // Apply program filter
    if (filterProgram !== "all") {
      filtered = filtered.filter((entry) =>
        entry.program_details.some(
          (detail) => detail.enrollment_info.program_name === filterProgram
        )
      );
    }

    // Apply CPD category filter
    if (filterCPDCategory !== "all") {
      filtered = filtered.filter((entry) =>
        entry.program_details.some(
          (detail) => detail.applied_criteria_info?.category_name === filterCPDCategory
        )
      );
    }

    // Apply search
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (entry) =>
          entry.activity_details.title.toLowerCase().includes(searchLower) ||
          (entry.activity_details.description &&
            entry.activity_details.description.toLowerCase().includes(searchLower)) ||
          (entry.activity_details.provider &&
            entry.activity_details.provider.toLowerCase().includes(searchLower)) ||
          entry.program_details.some((detail) =>
            detail.enrollment_info.program_name.toLowerCase().includes(searchLower)
          ) ||
          entry.program_details.some((detail) =>
            detail.applied_criteria_info?.category_name
              .toLowerCase()
              .includes(searchLower)
          )
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "points-desc":
          return b.total_points_earned - a.total_points_earned;
        case "points-asc":
          return a.total_points_earned - b.total_points_earned;
        case "hours-desc":
          return b.hours_spent - a.hours_spent;
        case "hours-asc":
          return a.hours_spent - b.hours_spent;
        case "date-asc":
          return new Date(a.completed_at).getTime() - new Date(b.completed_at).getTime();
        case "date-desc":
        default:
          return new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime();
      }
    });

    setFilteredLogEntries(filtered);
    setTotalPages(Math.ceil(filtered.length / itemsPerPage));
    setCurrentPage(1); // Reset to first page on filter change
  }, [searchTerm, filterCategory, filterProgram, filterCPDCategory, sortBy, logEntries]);

  const paginatedLogEntries = filteredLogEntries.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const renderPaginationItems = () => {
    const items = [];
    const maxDisplayedPages = 5;

    if (totalPages <= maxDisplayedPages) {
      for (let i = 1; i <= totalPages; i++) {
        items.push(
          <PaginationItem key={i}>
            <PaginationLink
              isActive={currentPage === i}
              onClick={() => setCurrentPage(i)}
            >
              {i}
            </PaginationLink>
          </PaginationItem>
        );
      }
    } else {
      // Always show first page
      items.push(
        <PaginationItem key={1}>
          <PaginationLink isActive={currentPage === 1} onClick={() => setCurrentPage(1)}>
            1
          </PaginationLink>
        </PaginationItem>
      );

      // Logic for showing ellipsis and surrounding current page
      if (currentPage > 3) {
        items.push(
          <PaginationItem key="ellipsis-1">
            <PaginationEllipsis />
          </PaginationItem>
        );
      }

      // Show current page and adjacent pages
      const startPage = Math.max(2, currentPage - 1);
      const endPage = Math.min(totalPages - 1, currentPage + 1);

      for (let i = startPage; i <= endPage; i++) {
        if (i > 1 && i < totalPages) {
          items.push(
            <PaginationItem key={i}>
              <PaginationLink
                isActive={currentPage === i}
                onClick={() => setCurrentPage(i)}
              >
                {i}
              </PaginationLink>
            </PaginationItem>
          );
        }
      }

      // Show ellipsis if needed
      if (currentPage < totalPages - 2) {
        items.push(
          <PaginationItem key="ellipsis-2">
            <PaginationEllipsis />
          </PaginationItem>
        );
      }

      // Always show last page
      items.push(
        <PaginationItem key={totalPages}>
          <PaginationLink
            isActive={currentPage === totalPages}
            onClick={() => setCurrentPage(totalPages)}
          >
            {totalPages}
          </PaginationLink>
        </PaginationItem>
      );
    }

    return items;
  };

  const handleDeleteEntry = async () => {
    if (!entryToDelete) return;

    setIsDeleting(true);
    try {
      const result = await deleteCpdLogEntry(entryToDelete.id);

      if (result.status === "success") {
        // Remove the deleted entry from the local state
        setLogEntries((prev) => prev.filter((entry) => entry.id !== entryToDelete.id));
        setFilteredLogEntries((prev) =>
          prev.filter((entry) => entry.id !== entryToDelete.id)
        );

        // Close the dialog
        setDeleteDialogOpen(false);
        setEntryToDelete(null);

        console.log("Entry deleted successfully");
      } else {
        console.error("Failed to delete entry:", result.errorDetails);
        // TODO: Show error message to user
      }
    } catch (error) {
      console.error("Error deleting entry:", error);
      // TODO: Show error message to user
    } finally {
      setIsDeleting(false);
    }
  };

  const openDeleteDialog = (entry: CPDLogbookEntry) => {
    setEntryToDelete(entry);
    setDeleteDialogOpen(true);
  };

  return (
    <section className="flex flex-col gap-4 p-4 min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-red-700 via-red-600 to-red-500 text-white rounded-xl">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl">
            <h1 className="text-4xl font-bold mb-4 tracking-tight">My CPD Activities</h1>
            <p className="text-xl opacity-90 max-w-2xl leading-relaxed">
              View, manage, and log your Continuing Professional Development (CPD)
              activities. Keep track of your learning journey and ensure you meet your
              professional development goals.
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-4">
        {/* Summary Stats */}
        {!loading && (
          <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {totalActivitiesCount}
              </div>
              <div className="text-sm text-gray-600">Total Activities</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {totalHours.toFixed(1)}
              </div>
              <div className="text-sm text-gray-600">Total Hours</div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="mb-8">
          <div className="flex gap-4">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Search by title, provider..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white border-gray-300 focus:ring-red-500 focus:border-red-500"
                />
              </div>
            </div>

            {/* Single Filter Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="w-auto justify-between min-w-[120px] border-gray-300 text-gray-900 focus:ring-red-500 focus:border-red-500"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                  {(filterCategory !== "all" ||
                    filterProgram !== "all" ||
                    filterCPDCategory !== "all") && (
                    <span className="ml-2 bg-red-100 text-red-800 text-xs rounded-full px-2 py-0.5">
                      {[
                        filterCategory !== "all" ? 1 : 0,
                        filterProgram !== "all" ? 1 : 0,
                        filterCPDCategory !== "all" ? 1 : 0,
                      ].reduce((a, b) => a + b, 0)}
                    </span>
                  )}
                  <ChevronDown className="h-4 w-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64" align="end">
                {/* Activity Type Filter Section */}
                <DropdownMenuLabel>Activity Type</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setFilterCategory("all")}>
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      filterCategory === "all" ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  All Activity Types
                </DropdownMenuItem>
                {availableCategories.map((category) => (
                  <DropdownMenuItem
                    key={category}
                    onClick={() => setFilterCategory(category)}
                  >
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        filterCategory === category ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    {category.charAt(0).toUpperCase() +
                      category.slice(1).replace(/_/g, " ")}
                  </DropdownMenuItem>
                ))}

                <DropdownMenuSeparator />

                {/* Program Filter Section */}
                <DropdownMenuLabel>Credential System</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setFilterProgram("all")}>
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      filterProgram === "all" ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  All Credentials
                </DropdownMenuItem>
                {availablePrograms.map((program) => (
                  <DropdownMenuItem
                    key={program}
                    onClick={() => setFilterProgram(program)}
                  >
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        filterProgram === program ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    {program}
                  </DropdownMenuItem>
                ))}

                <DropdownMenuSeparator />

                {/* CPD Category Filter Section */}
                <DropdownMenuLabel>CPD Category</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setFilterCPDCategory("all")}>
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      filterCPDCategory === "all" ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  All Categories
                </DropdownMenuItem>
                {availableCPDCategories.map((cpdCategory) => (
                  <DropdownMenuItem
                    key={cpdCategory}
                    onClick={() => setFilterCPDCategory(cpdCategory)}
                  >
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        filterCPDCategory === cpdCategory ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    {cpdCategory}
                  </DropdownMenuItem>
                ))}

                {/* Clear All Filters */}
                {(filterCategory !== "all" ||
                  filterProgram !== "all" ||
                  filterCPDCategory !== "all") && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => {
                        setFilterCategory("all");
                        setFilterProgram("all");
                        setFilterCPDCategory("all");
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
                <DropdownMenuItem onClick={() => setSortBy("points-desc")}>
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      sortBy === "points-desc" ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  Most Points First
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy("points-asc")}>
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      sortBy === "points-asc" ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  Least Points First
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy("hours-desc")}>
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      sortBy === "hours-desc" ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  Most Hours First
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy("hours-asc")}>
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      sortBy === "hours-asc" ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  Least Hours First
                </DropdownMenuItem>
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
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Add Log Entry Button */}
            <Link href={"/create-activity"} className="ml-auto">
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Log Entry
              </Button>
            </Link>
          </div>
        </div>
        <Card className="shadow-md">
          <CardContent className="p-6">
            {loading ? (
              renderLoadingSkeleton()
            ) : error ? (
              <div className="text-center py-12">
                <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  Unable to Load Your Activities
                </h3>
                <p className="text-gray-600 mb-4 max-w-md mx-auto">{error}</p>
                <Button
                  onClick={refreshData}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  <RefreshCcw className="h-4 w-4 mr-2" />
                  Try Again
                </Button>
              </div>
            ) : (
              renderActivitiesTable(paginatedLogEntries)
            )}

            {totalPages > 1 && (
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
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-sm mx-auto p-6 rounded-lg shadow-lg bg-white">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-gray-900">
              Confirm Deletion
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-700 mb-4">
              {entryToDelete && (
                <>
                  Are you sure you want to delete the activity{" "}
                  <span className="font-medium">
                    {formatActivityTitle(entryToDelete)}
                  </span>
                  ? This action cannot be undone.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteEntry}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeleting ? (
                <>
                  <div className="animate-spin h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Activity
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
