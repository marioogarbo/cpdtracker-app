"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle, Loader2, AlertCircle, ArrowLeft, Home } from "lucide-react";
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
import { verifyCheckoutSession, CheckoutSessionStatus } from "@/lib/api/subscriptions";
import { toast } from "sonner";

function SubscriptionSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [sessionData, setSessionData] = useState<CheckoutSessionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (!sessionId) {
      setError("No session ID provided");
      setLoading(false);
      return;
    }

    const verifySession = async () => {
      try {
        setLoading(true);
        const data = await verifyCheckoutSession(sessionId);
        setSessionData(data);

        if (data.status === "complete") {
          toast.success("Subscription activated successfully!");
        }
      } catch (err) {
        console.error("Failed to verify session:", err);
        setError(
          "Failed to verify your subscription. Please contact support if you were charged."
        );
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, [sessionId]);

  const formatAmount = (amount: number | null, currency: string | null) => {
    if (!amount || !currency) return "N/A";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount / 100); // Stripe amounts are in cents
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "complete":
        return "bg-green-100 text-green-800 border-green-200";
      case "open":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "expired":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800 border-green-200";
      case "unpaid":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "no_payment_required":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-lg font-medium">Verifying your subscription...</p>
            <p className="text-sm text-muted-foreground mt-2">
              This may take a few moments
            </p>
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
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
            <CardTitle className="text-xl text-red-600">Verification Failed</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardFooter className="flex flex-col gap-3">
            <Button onClick={() => router.push("/pricing")} className="w-full">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Pricing
            </Button>
            <Button variant="outline" onClick={() => router.push("/")} className="w-full">
              <Home className="mr-2 h-4 w-4" />
              Go Home
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (!sessionData) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>No session data found</CardTitle>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const isSuccess =
    sessionData.status === "complete" && sessionData.payment_status === "paid";

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div
            className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
              isSuccess ? "bg-green-100" : "bg-yellow-100"
            }`}
          >
            {isSuccess ? (
              <CheckCircle className="h-8 w-8 text-green-600" />
            ) : (
              <AlertCircle className="h-8 w-8 text-yellow-600" />
            )}
          </div>
          <CardTitle
            className={`text-2xl ${isSuccess ? "text-green-600" : "text-yellow-600"}`}
          >
            {isSuccess ? "Subscription Activated!" : "Payment Processing"}
          </CardTitle>
          <CardDescription className="text-base">
            {isSuccess
              ? "Welcome to your new subscription. You now have access to all premium features."
              : "Your payment is being processed. You should receive confirmation shortly."}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Session Status */}
          <div className="flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Session Status:</span>
              <Badge className={getStatusColor(sessionData.status)}>
                {sessionData.status.replace("_", " ").toUpperCase()}
              </Badge>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-medium">Payment Status:</span>
              <Badge className={getPaymentStatusColor(sessionData.payment_status)}>
                {sessionData.payment_status.replace("_", " ").toUpperCase()}
              </Badge>
            </div>

            {sessionData.amount_total && (
              <div className="flex items-center justify-between">
                <span className="font-medium">Amount:</span>
                <span className="font-semibold">
                  {formatAmount(sessionData.amount_total, sessionData.currency)}
                </span>
              </div>
            )}

            {sessionData.customer_email && (
              <div className="flex items-center justify-between">
                <span className="font-medium">Email:</span>
                <span>{sessionData.customer_email}</span>
              </div>
            )}
          </div>

          {/* Subscription Details */}
          {sessionData.subscription && (
            <div className="border-t pt-6">
              <h3 className="font-semibold text-lg mb-4">Subscription Details</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Plan:</span>
                  <span>{sessionData.subscription.plan?.name || "N/A"}</span>
                </div>

                {sessionData.subscription.price && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Billing:</span>
                      <span className="capitalize">
                        {formatAmount(
                          sessionData.subscription.price.price * 100,
                          sessionData.subscription.price.currency
                        )}{" "}
                        / {sessionData.subscription.price.interval}
                      </span>
                    </div>
                  </>
                )}

                <div className="flex items-center justify-between">
                  <span className="font-medium">Status:</span>
                  <Badge
                    className={
                      sessionData.subscription.is_active
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }
                  >
                    {sessionData.subscription.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>

                {sessionData.subscription.end_date && (
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Next Billing:</span>
                    <span>
                      {new Date(sessionData.subscription.end_date).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Features or Next Steps */}
          {isSuccess && (
            <div className="border-t pt-6">
              <h3 className="font-semibold text-lg mb-4">What&apos;s Next?</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Access to all premium features
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  24/7 priority customer support
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Regular feature updates
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Manage your subscription anytime
                </li>
              </ul>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-col gap-3 pt-6">
          <Button
            onClick={() => (window.location.href = "/dashboard")}
            className="w-full"
          >
            <Home className="mr-2 h-4 w-4" />
            Go to Dashboard
          </Button>

          <div className="flex gap-3 w-full">
            <Button
              variant="outline"
              onClick={() => router.push("/pricing")}
              className="flex-1"
            >
              View Plans
            </Button>{" "}
            <Button
              variant="outline"
              onClick={() => router.push("/subscriptions/manage")}
              className="flex-1"
            >
              Manage Subscription
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function SubscriptionSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
              <p className="text-lg font-medium">Loading...</p>
            </CardContent>
          </Card>
        </div>
      }
    >
      <SubscriptionSuccessContent />
    </Suspense>
  );
}
