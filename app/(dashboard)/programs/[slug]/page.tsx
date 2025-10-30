"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { getProgramDetails } from "@/lib/api/programs";
import { DetailedCredentialingProgram } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertCircle,
  Users,
  Target,
  BookOpen,
  Award,
  ArrowLeft,
  Settings,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import EnrollmentDialog from "@/components/enrollment-dialog";

export default function ProgramDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const programSlug = params.slug as string;

  const [program, setProgram] = React.useState<DetailedCredentialingProgram | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [showEnrollmentDialog, setShowEnrollmentDialog] = React.useState(false);

  React.useEffect(() => {
    const fetchProgram = async () => {
      if (!programSlug) return;

      setLoading(true);
      setError(null);

      try {
        const response = await getProgramDetails(programSlug);
        if (response.status === "success" && response.data) {
          setProgram(response.data);
        } else {
          setError("Failed to load program details");
        }
      } catch (err) {
        console.error("Error fetching program details:", err);
        setError("An unexpected error occurred while loading program details");
      } finally {
        setLoading(false);
      }
    };

    fetchProgram();
  }, [programSlug]);

  const handleEnrollmentSuccess = () => {
    toast.success(`Successfully set up ${program?.name}!`);
    // Could refresh program data or redirect if needed
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Skeleton className="h-10 w-32 mb-4" />
          <Skeleton className="h-8 w-96 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-48" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-32 w-full" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-40" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-48 w-full" />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <div className="text-center">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Unable to Load Program
            </h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <div className="flex gap-4 justify-center">
              <Button onClick={() => router.back()} variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go Back
              </Button>
              <Button onClick={() => window.location.reload()}>Try Again</Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!program) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Program Not Found</h2>
          <p className="text-gray-600 mb-6">
            The program you&apos;re looking for doesn&apos;t exist or has been removed.
          </p>
          <Link href="/programs">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Programs
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-8">
        <Link href="/programs">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Programs
          </Button>
        </Link>

        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{program.name}</h1>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-gray-400" />
                <span className="text-gray-600">{program.provider}</span>
              </div>
            </div>

            <div className="flex-shrink-0">
              <Button
                onClick={() => setShowEnrollmentDialog(true)}
                size="lg"
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                <Award className="h-4 w-4 mr-2" />
                Set Up This Credential
              </Button>
            </div>
          </div>

          {program.description && (
            <p className="text-gray-600 text-lg leading-relaxed">{program.description}</p>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto">
        {/* Main Content */}
        <div>
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="rules">CPD Categories</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="space-y-6">
              {/* Program Requirements */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Program Requirements & Methodology
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">Methodology</label>
                        <p className="text-lg font-semibold text-gray-700">
                          {program.methodology_display}
                        </p>
                      </div>

                      <div>
                        <label className="text-sm font-medium">Renewal Period</label>
                        <p className="text-lg font-semibold text-gray-700">
                          {program.renewal_period_display}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {program.required_hours_display && (
                        <div>
                          <label className="text-sm font-medium">Required Hours</label>
                          <p className="text-lg font-semibold text-gray-600">
                            {program.required_hours_display} hours
                          </p>
                        </div>
                      )}

                      {program.required_points_display && (
                        <div>
                          <label className="text-sm font-medium text-gray-700">
                            Required Points
                          </label>
                          <p className="text-lg font-semibold text-gray-600">
                            {program.required_points_display} points
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {program.allow_carryover && (
                    <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">Carryover Policy</h4>
                      <p className="text-sm text-blue-700">
                        This program allows carryover of unused credits to the next cycle.
                        {program.max_carryover_hours_display && (
                          <span>
                            {" "}
                            Maximum carryover hours: {program.max_carryover_hours_display}
                          </span>
                        )}
                        {program.max_carryover_points_display && (
                          <span>
                            {" "}
                            Maximum carryover points:{" "}
                            {program.max_carryover_points_display}
                          </span>
                        )}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Need Help */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Need Help?</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-gray-600">
                    Have questions about this program or need assistance with enrollment?
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 justify-start">
                      <FileText className="h-4 w-4 mr-2" />
                      Program Documentation
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1 justify-start">
                      <Users className="h-4 w-4 mr-2" />
                      Contact Support
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>{" "}
            <TabsContent value="rules" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    CPD Categories ({program.category_rules.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {program.category_rules.length === 0 ? (
                    <div className="text-center py-8">
                      <Settings className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600">
                        No specific category rules defined for this program.
                      </p>
                      <p className="text-sm text-gray-500 mt-2">
                        Activities will use their default point values.
                      </p>
                    </div>
                  ) : (
                    <TooltipProvider>
                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-gray-50">
                              <TableHead className="font-semibold">Code</TableHead>
                              <TableHead className="font-semibold">
                                Category Name
                              </TableHead>
                              <TableHead className="font-semibold">Description</TableHead>
                              <TableHead className="text-right font-semibold">
                                Points per Hour
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {program.category_rules
                              .sort((a, b) => a.sort_order - b.sort_order)
                              .map((rule) => (
                                <TableRow key={rule.id}>
                                  <TableCell className="font-medium">
                                    <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                                      {rule.category_code}
                                    </code>
                                  </TableCell>
                                  <TableCell className="font-medium">
                                    {rule.category_name}
                                  </TableCell>
                                  <TableCell className="max-w-xs">
                                    {rule.category_description ? (
                                      rule.category_description.length > 100 ? (
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <span className="cursor-help text-gray-600">
                                              {rule.category_description.substring(
                                                0,
                                                100
                                              )}
                                              ...
                                            </span>
                                          </TooltipTrigger>
                                          <TooltipContent
                                            side="top"
                                            className="max-w-sm p-3 text-sm"
                                          >
                                            <p>{rule.category_description}</p>
                                          </TooltipContent>
                                        </Tooltip>
                                      ) : (
                                        <span className="text-gray-600">
                                          {rule.category_description}
                                        </span>
                                      )
                                    ) : (
                                      <span className="text-gray-400 italic">
                                        No description provided
                                      </span>
                                    )}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <Badge variant="secondary" className="font-mono">
                                      {rule.points_per_hour}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              ))}
                          </TableBody>
                        </Table>
                      </div>
                    </TooltipProvider>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Enrollment Dialog */}
      <EnrollmentDialog
        isOpen={showEnrollmentDialog}
        onClose={() => setShowEnrollmentDialog(false)}
        onEnrollmentSuccess={handleEnrollmentSuccess}
        program={program}
      />
    </section>
  );
}
