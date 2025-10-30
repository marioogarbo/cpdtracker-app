"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Calendar,
  AlertCircle,
  CheckCircle,
  Loader2,
  X,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getCurrentSubscription,
  getSubscriptionPlans,
  cancelSubscription,
  UserSubscription,
  SubscriptionPlan,
} from "@/lib/api/subscriptions";
import { toast } from "sonner";

export default function SubscriptionManagementPage() {
  const router = useRouter();
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [canceling, setCanceling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subscriptionData, plansData] = await Promise.all([
          getCurrentSubscription().catch(() => null),
          getSubscriptionPlans(),
        ]);
        setSubscription(subscriptionData);
        setPlans(plansData);
      } catch (err) {
        setError("Failed to load subscription data");
        console.error("Error fetching subscription data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);
  const handleCancelSubscription = async () => {
    const endDate = subscription?.end_date
      ? formatDate(subscription.end_date)
      : "the end of your current billing period";
    const confirmed = window.confirm(
      `Are you sure you want to cancel your subscription? You'll continue to have access until ${endDate}.`
    );

    if (!confirmed) return;

    try {
      setCanceling(true);
      await cancelSubscription();
      toast.success(
        "Subscription will be canceled at the end of the current billing period"
      );

      // Refresh subscription data
      const updatedSubscription = await getCurrentSubscription();
      setSubscription(updatedSubscription);
    } catch (err) {
      toast.error("Failed to cancel subscription. Please try again.");
      console.error("Error canceling subscription:", err);
    } finally {
      setCanceling(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatPrice = (price: number, currency: string = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(price);
  };

  const getStatusBadge = (status: string, isActive: boolean) => {
    if (isActive) {
      return (
        <Badge className="bg-green-100 text-green-800 border-green-200">
          <CheckCircle className="mr-1 h-3 w-3" />
          Active
        </Badge>
      );
    }

    switch (status) {
      case "canceled":
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <X className="mr-1 h-3 w-3" />
            Canceled
          </Badge>
        );
      case "past_due":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
            <AlertCircle className="mr-1 h-3 w-3" />
            Past Due
          </Badge>
        );
      case "trialing":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Trial</Badge>;
      default:
        return <Badge variant="outline">{status.replace("_", " ").toUpperCase()}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-lg font-medium">Loading subscription details...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-xl text-red-600">Error Loading Data</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={() => window.location.reload()} className="w-full">
              Try Again
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Subscription Management</h1>
            <p className="text-muted-foreground">
              Manage your subscription and billing preferences
            </p>
          </div>
        </div>

        {!subscription || !subscription.plan ? (
          /* No Subscription */
          <Card>
            <CardHeader className="text-center">
              <CardTitle>No Active Subscription</CardTitle>
              <CardDescription>
                You don&apos;t have an active subscription. Choose a plan to get started.
              </CardDescription>
            </CardHeader>
            <CardFooter className="flex justify-center">
              <Button onClick={() => router.push("/pricing")}>View Pricing Plans</Button>
            </CardFooter>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Current Subscription */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Current Plan
                  </CardTitle>
                  {getStatusBadge(subscription.status, subscription.is_active)}
                </div>
                <CardDescription>
                  Your current subscription details and billing information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="font-medium">Plan:</span>
                    <span>{subscription.plan.name}</span>
                  </div>

                  {subscription.price && (
                    <div className="flex justify-between">
                      <span className="font-medium">Price:</span>
                      <span>
                        {formatPrice(subscription.price.price)} /{" "}
                        {subscription.price.interval}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span className="font-medium">Status:</span>
                    <span className="capitalize">
                      {subscription.status.replace("_", " ")}
                    </span>
                  </div>

                  {subscription.start_date && (
                    <div className="flex justify-between">
                      <span className="font-medium">Started:</span>
                      <span>{formatDate(subscription.start_date)}</span>
                    </div>
                  )}

                  {subscription.end_date && (
                    <div className="flex justify-between">
                      <span className="font-medium">
                        {subscription.canceled_at ? "Ends:" : "Next Billing:"}
                      </span>
                      <span>{formatDate(subscription.end_date)}</span>
                    </div>
                  )}

                  {subscription.canceled_at && (
                    <div className="flex justify-between">
                      <span className="font-medium">Canceled:</span>
                      <span>{formatDate(subscription.canceled_at)}</span>
                    </div>
                  )}
                </div>

                {subscription.plan.description && (
                  <div className="border-t pt-4">
                    <p className="text-sm text-muted-foreground">
                      {subscription.plan.description}
                    </p>
                  </div>
                )}
              </CardContent>
              {subscription.is_active && !subscription.canceled_at && (
                <CardFooter>
                  <Button
                    variant="destructive"
                    className="w-full"
                    onClick={handleCancelSubscription}
                    disabled={canceling}
                  >
                    {canceling ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Canceling...
                      </>
                    ) : (
                      "Cancel Subscription"
                    )}
                  </Button>
                </CardFooter>
              )}
            </Card>

            {/* Billing History / Plan Features */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Plan Features
                </CardTitle>
                <CardDescription>Features included in your current plan</CardDescription>
              </CardHeader>
              <CardContent>
                {subscription.plan.features &&
                Array.isArray(subscription.plan.features) ? (
                  <ul className="space-y-2">
                    {subscription.plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No specific features listed for this plan.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Available Plans */}
        <Card>
          <CardHeader>
            <CardTitle>Available Plans</CardTitle>
            <CardDescription>
              {subscription?.plan
                ? "Switch to a different plan or upgrade your current subscription"
                : "Choose a plan that fits your needs"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {plans.map((plan) => {
                const monthlyPrice = plan.pricing_tiers?.find(
                  (p) => p.interval === "monthly"
                );
                const isCurrentPlan = subscription?.plan?.id === plan.id;

                return (
                  <Card
                    key={plan.id}
                    className={`relative ${isCurrentPlan ? "ring-2 ring-primary" : ""}`}
                  >
                    {isCurrentPlan && (
                      <Badge className="absolute -top-2 left-4 bg-primary">
                        Current Plan
                      </Badge>
                    )}
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg">{plan.name}</CardTitle>
                      <CardDescription className="text-sm">
                        {plan.description}
                      </CardDescription>
                      {monthlyPrice && (
                        <div className="text-2xl font-bold">
                          {formatPrice(monthlyPrice.price)}
                          <span className="text-sm font-normal text-muted-foreground">
                            /{monthlyPrice.interval}
                          </span>
                        </div>
                      )}
                    </CardHeader>
                    <CardFooter>
                      {isCurrentPlan ? (
                        <Button disabled className="w-full">
                          Current Plan
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => router.push("/pricing")}
                        >
                          {subscription?.plan ? "Switch Plan" : "Get Started"}
                        </Button>
                      )}
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
