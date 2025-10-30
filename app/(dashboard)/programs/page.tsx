"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getAvailablePrograms } from "@/lib/api/programs";
import { CredentialingProgram } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  AlertCircle,
  Users,
  Calendar,
  Clock,
  Target,
  Search,
  BookOpen,
  RefreshCcw,
  Eye,
  SortAsc,
  Filter,
  ChevronDown,
  Check,
  X,
} from "lucide-react";
import Link from "next/link";

export default function ProgramsPage() {
  const [programs, setPrograms] = useState<CredentialingProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterProvider, setFilterProvider] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [filteredPrograms, setFilteredPrograms] = useState<CredentialingProgram[]>([]);

  // Derived values for filter options
  const availableProviders = useMemo(() => {
    const providers = new Set(programs.map((p) => p.provider));
    return Array.from(providers).sort();
  }, [programs]);

  const fetchPrograms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getAvailablePrograms();
      if (response.status === "success" && response.data) {
        setPrograms(response.data);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      setError(
        "Failed to connect to the server. Please check your internet connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  useEffect(() => {
    let filtered = [...programs];

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (program) =>
          program.name.toLowerCase().includes(searchLower) ||
          program.provider.toLowerCase().includes(searchLower) ||
          (program.description && program.description.toLowerCase().includes(searchLower))
      );
    }

    // Apply provider filter
    if (filterProvider !== "all") {
      filtered = filtered.filter((program) => program.provider === filterProvider);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: string;
      let bValue: string;

      switch (sortBy) {
        case "name":
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case "provider":
          aValue = a.provider.toLowerCase();
          bValue = b.provider.toLowerCase();
          break;
        default:
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
      }

      if (sortOrder === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    setFilteredPrograms(filtered);
  }, [searchTerm, filterProvider, sortBy, sortOrder, programs]);

  return (
    <section className="flex flex-col gap-4 p-4 min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-red-700 via-red-600 to-red-500 text-white rounded-xl">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl">
            <h1 className="text-4xl font-bold mb-4 tracking-tight">
              Credentialing Systems
            </h1>
            <p className="text-xl opacity-90 max-w-2xl leading-relaxed mb-6">
              Set up and configure the credentialing systems you are part of to track your
              specific CPD requirements and maintain your professional certifications.
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-4">
        {/* Search and Filter Section */}
        <div className="mb-8">
          <div className="flex gap-4">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Search programs, providers, professions..."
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
                  {filterProvider !== "all" && (
                    <span className="ml-2 bg-red-100 text-red-800 text-xs rounded-full px-2 py-0.5">
                      1
                    </span>
                  )}
                  <ChevronDown className="h-4 w-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64" align="center">
                {/* Provider Filter Section */}
                <DropdownMenuLabel>Provider</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setFilterProvider("all")}>
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      filterProvider === "all" ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  All Providers
                </DropdownMenuItem>
                {availableProviders.map((provider) => (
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

                {/* Clear All Filters */}
                {filterProvider !== "all" && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => {
                        setFilterProvider("all");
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

            {/* Sort Dropdown */}
            <Select
              value={`${sortBy}-${sortOrder}`}
              onValueChange={(value) => {
                const [newSortBy, newSortOrder] = value.split("-");
                setSortBy(newSortBy);
                setSortOrder(newSortOrder as "asc" | "desc");
              }}
            >
              <SelectTrigger className="w-[180px] bg-white border-gray-300 focus:ring-red-500 focus:border-red-500">
                <SortAsc className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                <SelectItem value="name-desc">Name (Z-A)</SelectItem>
                <SelectItem value="provider-asc">Provider (A-Z)</SelectItem>
                <SelectItem value="provider-desc">Provider (Z-A)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Programs Grid */}
        <div className="mb-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-medium text-red-800 mb-1">Unable to Load Programs</h3>
                <p className="text-sm text-red-700">{error}</p>
                <Button
                  onClick={fetchPrograms}
                  size="sm"
                  className="mt-2 bg-red-600 hover:bg-red-700 text-white"
                >
                  <RefreshCcw className="h-4 w-4 mr-2" />
                  Try Again
                </Button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <Card key={index} className="shadow-md">
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-3/4 mb-4" />
                    <Skeleton className="h-4 w-1/2 mb-4" />
                    <Skeleton className="h-20 w-full mb-4" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                    </div>
                    <Skeleton className="h-10 w-full mt-4" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredPrograms.length === 0 ? (
            <div className="text-center py-16">
              <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {searchTerm || filterProvider !== "all"
                  ? "No programs match your criteria"
                  : "No programs available"}
              </h3>
              <p className="text-gray-600 max-w-md mx-auto mb-4">
                {searchTerm || filterProvider !== "all"
                  ? "Try adjusting your search criteria or filters to find more programs."
                  : "There are currently no credentialing programs available for enrollment."}
              </p>
              {(searchTerm || filterProvider !== "all") && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm("");
                    setFilterProvider("all");
                    setSortBy("name");
                    setSortOrder("asc");
                  }}
                  className="text-red-600 border-red-200 hover:bg-red-50"
                >
                  Clear All Filters
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPrograms.map((program) => (
                <Card
                  key={program.id}
                  className="shadow-lg hover:shadow-xl transition-shadow duration-300 rounded-lg overflow-hidden flex flex-col"
                >
                  <CardContent className="p-6 py-2 flex flex-col flex-grow">
                    <div className="mb-6">
                      <h3 className="text-2xl font-semibold text-gray-800 mb-1 leading-tight">
                        {program.name}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Users className="h-4 w-4" />
                        <span>{program.provider}</span>
                      </div>
                    </div>

                    {program.description && (
                      <p className="text-gray-700 text-sm mb-6 line-clamp-3 leading-relaxed">
                        {program.description}
                      </p>
                    )}

                    <div className="space-y-3 mb-6 text-sm flex-grow">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-600" />
                        <span className="text-gray-600">
                          Renewal:{" "}
                          <span className="font-medium text-gray-700">
                            {program.renewal_period_display}
                          </span>
                        </span>
                      </div>

                      {program.required_hours_display && (
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-gray-600" />
                          <span className="text-gray-600">
                            Required:{" "}
                            <span className="font-medium text-gray-700">
                              {program.required_hours_display} hours
                            </span>
                          </span>
                        </div>
                      )}

                      {program.required_points_display && (
                        <div className="flex items-center gap-2">
                          <Target className="h-4 w-4 text-gray-600" />
                          <span className="text-gray-600">
                            Required:{" "}
                            <span className="font-medium text-gray-700">
                              {program.required_points_display} points
                            </span>
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-auto pt-4 border-t border-gray-100">
                      <Link href={`/programs/${program.slug}`} className="block">
                        <Button className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-3">
                          <Eye className="h-5 w-5" />
                          View Details & Set Up
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
