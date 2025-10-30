"use client";

import React, { useState, useEffect } from "react";

import StripeCheckoutButton from "./components/stripe-checkout-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, LogOut } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  getSubscriptionPlans,
  getCurrentSubscription,
  UserSubscription,
  SubscriptionPlan,
} from "@/lib/api/subscriptions";
import { useAuth } from "@/contexts/auth-context";

export default function PricingPage() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<UserSubscription | null>(
    null
  );
  const [isYearly, setIsYearly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { logout } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [plansData, subscriptionData] = await Promise.all([
          getSubscriptionPlans(),
          getCurrentSubscription().catch(() => null),
        ]);
        setPlans(plansData);
        setCurrentSubscription(subscriptionData);
      } catch (err) {
        setError("Failed to load subscription plans");
        console.log("Error fetching pricing data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getCurrentPrice = (plan: SubscriptionPlan) => {
    const interval = isYearly ? "yearly" : "monthly";
    return plan.pricing_tiers?.find((tier) => tier.interval === interval);
  };

  const getDisplayPrice = (plan: SubscriptionPlan) => {
    if (plan.custom_pricing) return "Custom";
    const currentPrice = getCurrentPrice(plan);
    return currentPrice ? formatPrice(currentPrice.price) : "Contact us";
  };

  const getFeatures = (plan: SubscriptionPlan): string[] => {
    // Handle different possible structures for features
    if (Array.isArray(plan.features)) {
      return plan.features;
    }
    if (typeof plan.features === "object" && plan.features !== null) {
      // If features is an object, try to extract an array from common keys
      if ("features" in plan.features && Array.isArray(plan.features.features)) {
        return plan.features.features;
      }
      if ("list" in plan.features && Array.isArray(plan.features.list)) {
        return plan.features.list;
      }
      // Convert object values to array
      return Object.values(plan.features).filter((value) => typeof value === "string");
    }
    // Default features if none provided
    return ["Access to all features", "24/7 customer support", "Regular updates"];
  };

  const getBillingPeriod = () => (isYearly ? "year" : "month");

  const isCurrentPlan = (plan: SubscriptionPlan) => {
    return currentSubscription?.plan?.id === plan.id;
  };

  const isPlanPopular = (plan: SubscriptionPlan) => {
    // Mark the middle-tier plan as popular, or use a plan property if available
    return (
      plan.name.toLowerCase().includes("pro") ||
      plan.name.toLowerCase().includes("professional")
    );
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        {/* Header Section Skeleton */}
        <div className="text-center mb-16">
          <Skeleton className="h-12 w-80 mx-auto mb-4" />
          <Skeleton className="h-6 w-96 mx-auto mb-8" />

          {/* Billing Toggle Skeleton */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-6 w-11 rounded-full" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>

        {/* Plans Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {[...Array(3)].map((_, index) => (
            <Card key={index} className="relative overflow-hidden">
              {/* Popular badge skeleton for middle card */}
              {index === 1 && (
                <div className="absolute top-0 left-0 right-0">
                  <Skeleton className="h-10 w-full rounded-none" />
                </div>
              )}

              <CardHeader className={index === 1 ? "pt-12" : ""}>
                <div className="flex items-center justify-between">
                  <Skeleton className="h-6 w-24" />
                  {index === 0 && <Skeleton className="h-5 w-16 rounded-full" />}
                </div>
                <Skeleton className="h-4 w-32 mt-2" />

                {/* Price Skeleton */}
                <div className="flex items-baseline gap-1 mt-4">
                  <Skeleton className="h-9 w-20" />
                  <Skeleton className="h-4 w-12" />
                </div>
              </CardHeader>

              <CardContent>
                {/* Features List Skeleton */}
                <div className="space-y-3">
                  {[...Array(4)].map((_, featureIndex) => (
                    <div key={featureIndex} className="flex items-start gap-3">
                      <Skeleton className="h-4 w-4 mt-0.5 flex-shrink-0 rounded-sm" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  ))}
                </div>
              </CardContent>

              <CardFooter>
                <Skeleton className="h-10 w-full" />
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* FAQ Section Skeleton */}
        <div className="text-center mt-16">
          <Skeleton className="h-4 w-64 mx-auto" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      {/* Logout Button */}
      <div className="absolute top-4 right-4 z-10">
        <Button
          variant="outline"
          size="sm"
          onClick={logout}
          className="flex items-center gap-2"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>

      <div className="container mx-auto px-4 py-16">
        {/* Header Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold tracking-tight mb-4">Choose Your Plan</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Select the perfect plan for your needs. Upgrade or downgrade at any time.
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <span
              className={`text-sm ${
                !isYearly ? "font-semibold" : "text-muted-foreground"
              }`}
            >
              Monthly
            </span>
            <button
              onClick={() => setIsYearly(!isYearly)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
                isYearly ? "bg-primary" : "bg-gray-200"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isYearly ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
            <span
              className={`text-sm ${
                isYearly ? "font-semibold" : "text-muted-foreground"
              }`}
            >
              Yearly
              {isYearly && (
                <Badge variant="secondary" className="ml-2 text-xs">
                  Save 20%
                </Badge>
              )}
            </span>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => {
            const isPopular = isPlanPopular(plan);
            const isCurrent = isCurrentPlan(plan);
            const displayPrice = getDisplayPrice(plan);
            const features = getFeatures(plan);
            const currentPrice = getCurrentPrice(plan);

            return (
              <Card
                key={plan.id}
                className={`relative overflow-hidden transition-all duration-200 hover:shadow-lg ${
                  isPopular ? "border-primary shadow-md scale-105" : ""
                } ${isCurrent ? "ring-2 ring-primary" : ""}`}
              >
                {isPopular && (
                  <div className="absolute top-0 left-0 right-0">
                    <div className="bg-primary text-primary-foreground text-center py-2 text-sm font-medium">
                      Most Popular
                    </div>
                  </div>
                )}

                <CardHeader className={isPopular ? "pt-12" : ""}>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl">{plan.name}</CardTitle>
                    {isCurrent && <Badge variant="secondary">Current</Badge>}
                  </div>
                  <CardDescription className="text-sm">
                    {plan.description}
                  </CardDescription>

                  {/* Price Display */}
                  <div className="flex items-baseline gap-1 mt-4">
                    <span className="text-3xl font-bold">{displayPrice}</span>
                    {displayPrice !== "Custom" && displayPrice !== "Contact us" && (
                      <span className="text-muted-foreground">/{getBillingPeriod()}</span>
                    )}
                  </div>
                </CardHeader>

                <CardContent>
                  {/* Features List */}
                  <ul className="space-y-3">
                    {features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter>
                  {isCurrent ? (
                    <Button disabled className="w-full">
                      Current Plan
                    </Button>
                  ) : (
                    <StripeCheckoutButton
                      priceId={currentPrice?.id}
                      className={`w-full ${
                        isPopular
                          ? "bg-primary hover:bg-primary/90"
                          : "bg-secondary hover:bg-secondary/80"
                      }`}
                    >
                      {currentSubscription ? "Switch Plan" : "Get Started"}
                    </StripeCheckoutButton>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {/* FAQ or Additional Info Section */}
        <div className="text-center mt-16">
          <p className="text-muted-foreground">
            Need help choosing?{" "}
            <a href="/contact" className="text-primary hover:underline">
              Contact our team
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
