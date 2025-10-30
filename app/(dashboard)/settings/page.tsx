"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  CreditCard,
  User,
  Settings,
  AlertCircle,
  CheckCircle,
  XCircle,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/contexts/auth-context";
import { getCurrentSubscription, type UserSubscription } from "@/lib/api/subscriptions";
import { toast } from "sonner";

export default function SettingsPage() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubscription = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const subscriptionData = await getCurrentSubscription();
      setSubscription(subscriptionData);
    } catch (err) {
      console.error("Error fetching subscription:", err);
      setError("Failed to load subscription details. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchSubscription();
    }
  }, [user, fetchSubscription]);

  const handleManageSubscription = () => {
    toast.info(
      "Subscription management is coming soon! This feature is currently under development.",
      {
        duration: 4000,
      }
    );
  };

  const handleViewBillingHistory = () => {
    toast.info(
      "Billing history view is coming soon! This feature is currently under development.",
      {
        duration: 4000,
      }
    );
  };

  const handleReactivateSubscription = () => {
    toast.info(
      "Subscription reactivation is coming soon! This feature is currently under development.",
      {
        duration: 4000,
      }
    );
  };

  const handleChoosePlan = () => {
    // This should navigate to pricing page when implemented
    toast.info(
      "Plan selection is coming soon! This feature is currently under development.",
      {
        duration: 4000,
      }
    );
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "trialing":
        return "bg-blue-100 text-blue-800";
      case "canceled":
        return "bg-yellow-100 text-yellow-800";
      case "past_due":
        return "bg-orange-100 text-orange-800";
      case "unpaid":
      case "incomplete":
      case "incomplete_expired":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
      case "trialing":
        return <CheckCircle className="h-4 w-4" />;
      case "canceled":
      case "past_due":
        return <AlertCircle className="h-4 w-4" />;
      case "unpaid":
      case "incomplete":
      case "incomplete_expired":
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  return (
    <section className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Settings className="h-8 w-8 text-red-600" />
          <h1 className="text-3xl font-bold text-gray-900">Account Settings</h1>
        </div>
        <p className="text-gray-600">
          Manage your account details and subscription preferences
        </p>
      </div>

      {/* User Profile Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Profile Information
          </CardTitle>
          <CardDescription>Your account and profile details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-500">Full Name</label>
              <p className="text-lg text-gray-900">
                {user?.first_name} {user?.last_name}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Email</label>
              <p className="text-lg text-gray-900">{user?.email}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Role</label>
              <p className="text-lg text-gray-900">
                {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : ""}
              </p>
            </div>
            {(user?.profession || user?.profession_name) && (
              <div>
                <label className="text-sm font-medium text-gray-500">Profession</label>
                <p className="text-lg text-gray-900">
                  {user?.profession_name || user?.profession || "Not specified"}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Subscription Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Subscription Details
          </CardTitle>
          <CardDescription>
            Your current subscription plan and billing information
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {loading ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-6 w-20" />
              </div>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            </div>
          ) : subscription ? (
            <div className="space-y-6">
              {/* Subscription Status */}
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">
                  {subscription.plan?.name || "No Active Plan"}
                </h3>
                <Badge
                  className={`${getStatusColor(
                    subscription.status
                  )} flex items-center gap-1`}
                >
                  {getStatusIcon(subscription.status)}
                  {subscription.status.charAt(0).toUpperCase() +
                    subscription.status.slice(1)}
                </Badge>
              </div>

              {/* Plan Description */}
              {subscription.plan?.description && (
                <p className="text-gray-600">{subscription.plan.description}</p>
              )}

              {/* Subscription Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Start Date
                    </label>
                    <p className="text-gray-900">{formatDate(subscription.start_date)}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      End Date
                    </label>
                    <p className="text-gray-900">{formatDate(subscription.end_date)}</p>
                  </div>

                  {subscription.trial_end && (
                    <div>
                      <label className="text-sm font-medium text-gray-500 flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Trial End
                      </label>
                      <p className="text-gray-900">
                        {formatDate(subscription.trial_end)}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  {subscription.price && (
                    <div>
                      <label className="text-sm font-medium text-gray-500 flex items-center gap-1">
                        <CreditCard className="h-4 w-4" />
                        Billing
                      </label>
                      <p className="text-gray-900">
                        ${subscription.price.price}{" "}
                        {subscription.price.currency.toUpperCase()}
                        <span className="text-sm text-gray-500 ml-1">
                          / {subscription.price.interval}
                        </span>
                      </p>
                    </div>
                  )}

                  {subscription.canceled_at && (
                    <div>
                      <label className="text-sm font-medium text-gray-500 flex items-center gap-1">
                        <XCircle className="h-4 w-4" />
                        Canceled On
                      </label>
                      <p className="text-gray-900">
                        {formatDate(subscription.canceled_at)}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-6 border-t">
                {subscription.status === "active" && (
                  <Button
                    variant="outline"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={handleManageSubscription}
                  >
                    Manage Subscription
                  </Button>
                )}
                {(subscription.status === "canceled" ||
                  subscription.status === "incomplete") && (
                  <Button
                    className="bg-red-600 hover:bg-red-700"
                    onClick={handleReactivateSubscription}
                  >
                    Reactivate Subscription
                  </Button>
                )}
                <Button variant="outline" onClick={handleViewBillingHistory}>
                  View Billing History
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <CreditCard className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No Active Subscription
              </h3>
              <p className="text-gray-500 mb-4">
                You don&apos;t have an active subscription. Subscribe to access all
                features.
              </p>
              <Button className="bg-red-600 hover:bg-red-700" onClick={handleChoosePlan}>
                Choose a Plan
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
