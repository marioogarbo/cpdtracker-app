"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { XCircle, AlertTriangle, ArrowLeft, Home, RefreshCw } from "lucide-react";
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

function SubscriptionCancelContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [reason, setReason] = useState<string | null>(null);

  const canceled = searchParams.get("canceled");
  const error = searchParams.get("error");
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    // Determine the reason for the cancellation
    if (error) {
      setReason("payment_error");
    } else if (canceled === "true") {
      setReason("user_canceled");
    } else if (sessionId) {
      setReason("session_expired");
    } else {
      setReason("unknown");
    }
  }, [canceled, error, sessionId]);

  const getIconAndColor = () => {
    switch (reason) {
      case "payment_error":
        return {
          icon: <AlertTriangle className="h-8 w-8 text-red-600" />,
          bgColor: "bg-red-100",
          textColor: "text-red-600",
          title: "Payment Failed",
          description:
            "There was an issue processing your payment. Please try again or use a different payment method.",
        };
      case "user_canceled":
        return {
          icon: <XCircle className="h-8 w-8 text-yellow-600" />,
          bgColor: "bg-yellow-100",
          textColor: "text-yellow-600",
          title: "Subscription Canceled",
          description:
            "You canceled the subscription process. No payment was charged to your account.",
        };
      case "session_expired":
        return {
          icon: <AlertTriangle className="h-8 w-8 text-orange-600" />,
          bgColor: "bg-orange-100",
          textColor: "text-orange-600",
          title: "Session Expired",
          description:
            "Your checkout session has expired. Please start the subscription process again.",
        };
      default:
        return {
          icon: <XCircle className="h-8 w-8 text-gray-600" />,
          bgColor: "bg-gray-100",
          textColor: "text-gray-600",
          title: "Subscription Not Completed",
          description: "The subscription process was not completed. Please try again.",
        };
    }
  };

  const { icon, bgColor, textColor, title, description } = getIconAndColor();

  const getNextSteps = () => {
    switch (reason) {
      case "payment_error":
        return [
          "Check if your payment method has sufficient funds",
          "Verify your card details are correct",
          "Try using a different payment method",
          "Contact your bank if the issue persists",
        ];
      case "user_canceled":
        return [
          "You can restart the subscription process anytime",
          "Review our pricing plans to find the best fit",
          "Contact support if you have questions",
          "Your account remains active with free tier access",
        ];
      case "session_expired":
        return [
          "Start a new subscription process",
          "Complete the checkout within the time limit",
          "Make sure you have a stable internet connection",
          "Contact support if you continue experiencing issues",
        ];
      default:
        return [
          "Try the subscription process again",
          "Clear your browser cache and cookies",
          "Use a different browser or device",
          "Contact our support team for assistance",
        ];
    }
  };

  const getPrimaryAction = () => {
    switch (reason) {
      case "payment_error":
      case "session_expired":
        return {
          text: "Try Again",
          icon: <RefreshCw className="mr-2 h-4 w-4" />,
          action: () => router.push("/pricing"),
        };
      case "user_canceled":
        return {
          text: "View Pricing",
          icon: <ArrowLeft className="mr-2 h-4 w-4" />,
          action: () => router.push("/pricing"),
        };
      default:
        return {
          text: "Back to Pricing",
          icon: <ArrowLeft className="mr-2 h-4 w-4" />,
          action: () => router.push("/pricing"),
        };
    }
  };

  const nextSteps = getNextSteps();
  const primaryAction = getPrimaryAction();
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div
            className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${bgColor}`}
          >
            {icon}
          </div>
          <CardTitle className={`text-2xl ${textColor}`}>{title}</CardTitle>
          <CardDescription className="text-base">{description}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Status Information */}
          <div className="flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Status:</span>
              <Badge variant="outline" className={`${textColor} border-current`}>
                {reason?.replace("_", " ").toUpperCase() || "UNKNOWN"}
              </Badge>
            </div>

            {sessionId && (
              <div className="flex items-center justify-between">
                <span className="font-medium">Session ID:</span>
                <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                  {sessionId.slice(0, 20)}...
                </span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="font-medium">Charged:</span>
              <Badge className="bg-green-100 text-green-800 border-green-200">NO</Badge>
            </div>
          </div>

          {/* Next Steps */}
          <div className="border-t pt-6">
            <h3 className="font-semibold text-lg mb-4">What You Can Do</h3>
            <ul className="space-y-3">
              {nextSteps.map((step, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                    <span className="text-xs font-medium text-primary">{index + 1}</span>
                  </div>
                  <span className="text-sm">{step}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Additional Help */}
          <div className="border-t pt-6">
            <h3 className="font-semibold text-lg mb-4">Need Help?</h3>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                  <span className="text-blue-600 text-sm">💬</span>
                </div>
                <div>
                  <p className="font-medium text-blue-900 mb-1">Contact Support</p>
                  <p className="text-sm text-blue-700">
                    If you continue to experience issues, our support team is here to
                    help. We&apos;ll assist you with the subscription process and answer
                    any questions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-3 pt-6">
          <Button onClick={primaryAction.action} className="w-full" size="lg">
            {primaryAction.icon}
            {primaryAction.text}
          </Button>

          <div className="flex gap-3 w-full">
            <Button variant="outline" onClick={() => router.push("/")} className="flex-1">
              <Home className="mr-2 h-4 w-4" />
              Go Home
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push("/support")}
              className="flex-1"
            >
              Get Help
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function SubscriptionCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">Loading...</div>
      }
    >
      <SubscriptionCancelContent />
    </Suspense>
  );
}
