"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Award,
  Users,
  AlertCircle,
  RefreshCcw,
  ListChecks,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { getAllEnrollments } from "@/lib/api/setup-credentials";
import { Button } from "@/components/ui/button";
import ProgramEnrollmentsSection from "./_components/program-enrollments-section";
import type { UserEnrollment } from "@/lib/types";

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [, setAnimateProgress] = useState(false);
  const [enrollments, setEnrollments] = useState<UserEnrollment[]>([]);
  const [error, setError] = useState<string | null>(null);

  const greeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return "Good morning";
    if (hours < 18) return "Good afternoon";
    return "Good evening";
  };

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async (isRefresh = false) => {
    if (!isRefresh) {
      setLoading(true);
    }
    setError(null);

    try {
      // Fetch user enrollments (including archived ones)
      const enrollmentsResponse = await getAllEnrollments();
      if (enrollmentsResponse.status === "success" && enrollmentsResponse.data) {
        setEnrollments(enrollmentsResponse.data);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setError(
        "We're having trouble loading your dashboard. This may be a temporary issue with our servers."
      );
    } finally {
      setLoading(false);
      if (!isRefresh) {
        setTimeout(() => setAnimateProgress(true), 300);
      }
    }
  }, []);

  // Fetch dashboard data
  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user, fetchDashboardData]);

  return (
    <section className="flex flex-col gap-4 p-4 min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-700 via-red-600 to-red-500 text-white rounded-xl">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl">
            <div className="flex justify-between items-start mb-4">
              <h1 className="text-4xl font-bold tracking-tight">
                {greeting()}, {user?.first_name}!
              </h1>
            </div>
            <p className="text-xl opacity-90 max-w-2xl leading-relaxed mb-6">
              Track your Continuing Professional Development progress, manage your
              activities, and stay up-to-date with industry requirements.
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
          {/* My Activities */}
          <Link
            href="/my-activities"
            className="bg-white rounded-xl shadow-md p-6 border-t-4 border-blue-500 hover:shadow-lg transition-all duration-300 group"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-500 text-sm mb-1">Quick Action</p>
                <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                  My Activities
                </h3>
                <p className="text-sm text-gray-600 mt-2">
                  View and manage your CPD activities
                </p>
              </div>
              <ListChecks className="h-10 w-10 text-blue-400 group-hover:text-blue-500 transition-colors" />
            </div>
          </Link>

          {/* CPD Catalog */}
          <Link
            href="/cpd-catalog"
            className="bg-white rounded-xl shadow-md p-6 border-t-4 border-green-500 hover:shadow-lg transition-all duration-300 group"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-500 text-sm mb-1">Quick Action</p>
                <h3 className="text-xl font-bold text-gray-900 group-hover:text-green-600 transition-colors">
                  CPD Catalog
                </h3>
                <p className="text-sm text-gray-600 mt-2">
                  Browse available CPD activities
                </p>
              </div>
              <BookOpen className="h-10 w-10 text-green-400 group-hover:text-green-500 transition-colors" />
            </div>
          </Link>

          {/* Set Up Credentials */}
          <Link
            href="/programs"
            className="bg-white rounded-xl shadow-md p-6 border-t-4 border-purple-500 hover:shadow-lg transition-all duration-300 group"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-500 text-sm mb-1">Quick Action</p>
                <h3 className="text-xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors">
                  Set Up Credentials
                </h3>
                <p className="text-sm text-gray-600 mt-2">Set up credentialing systems</p>
              </div>
              <Users className="h-10 w-10 text-purple-400 group-hover:text-purple-500 transition-colors" />
            </div>
          </Link>

          {/* Log New Activity */}
          <Link
            href="/create-activity"
            className="bg-white rounded-xl shadow-md p-6 border-t-4 border-orange-500 hover:shadow-lg transition-all duration-300 group"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-500 text-sm mb-1">Quick Action</p>
                <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors">
                  Log New Activity
                </h3>
                <p className="text-sm text-gray-600 mt-2">Add new CPD activities</p>
              </div>
              <Award className="h-10 w-10 text-orange-400 group-hover:text-orange-500 transition-colors" />
            </div>
          </Link>
        </div>

        {/* Main Content */}
        <div className="space-y-8">
          {/* Welcome message for new users */}
          {!loading && enrollments.length === 0 && (
            <div className="min-h-[300px] flex items-center justify-center">
              <div className="rounded-xl p-8 text-center">
                <div className="max-w-xl mx-auto">
                  <Award className="h-20 w-20 text-red-500 mx-auto mb-5" />
                  <h3 className="text-3xl font-bold text-gray-900 mb-3">
                    Welcome to CPD Auto!
                  </h3>
                  <p className="text-base text-gray-600 mb-6 leading-relaxed">
                    Begin your Continuing Professional Development journey by setting up
                    your credentialing systems from FIA, FPAS, or external providers. Once
                    set up, you can explore our CPD catalog and start logging your
                    activities.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                      href="/programs"
                      className="inline-flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-700 transition-colors"
                    >
                      <Users className="h-4 w-4" />
                      Set Up Credentials
                    </Link>
                    <Link
                      href="/cpd-catalog"
                      className="inline-flex items-center gap-2 bg-white text-red-600 border border-red-200 px-6 py-3 rounded-lg font-medium hover:bg-red-50 transition-colors"
                    >
                      <BookOpen className="h-4 w-4" />
                      Explore CPD Catalog
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Program Enrollments */}
          {!loading && enrollments.length > 0 && (
            <ProgramEnrollmentsSection enrollments={enrollments} loading={loading} />
          )}
        </div>
      </div>
    </section>
  );
}
