"use client";

import { useAuth } from "@/contexts/auth-context";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";

export default function MicrosoftAuthPage() {
  const [status, setStatus] = useState<"processing" | "success" | "error">(
    "processing"
  );
  const [retryCount, setRetryCount] = useState(0);
  const [countdown, setCountdown] = useState(5);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { microsoftAuth, isAuthenticated, error } = useAuth();

  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");

  const handleRedirect = useCallback(() => {
    router.push("/dashboard");
  }, [router]);

  // Countdown effect
  useEffect(() => {
    if (status === "success" && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (status === "success" && countdown === 0) {
      handleRedirect();
    }
  }, [status, countdown, handleRedirect]);

  // Authentication process
  useEffect(() => {
    const processAuth = async () => {
      if (isAuthenticated) {
        setStatus("success");
        return;
      }

      // Error from the OAuth provider
      if (errorParam) {
        toast.error("Microsoft login failed", {
          description:
            errorParam === "access_denied"
              ? "You declined the authorization request"
              : `Error: ${errorParam}`,
        });
        setStatus("error");
        return;
      }

      // Missing required parameters
      if (!code || !state) {
        if (!errorParam) {
          toast.error("Invalid authentication response", {
            description: "Missing required parameters",
          });
        }
        setStatus("error");
        return;
      }

      // CSRF validation
      const storedState = localStorage.getItem("oauthState");
      if (storedState && storedState !== state) {
        toast.error("Security validation failed", {
          description: "Authentication request cannot be verified",
        });
        setStatus("error");
        return;
      }

      try {
        await microsoftAuth(code, state);
        localStorage.removeItem("oauthState");
        setStatus("success");
      } catch (err) {
        // Auto-retry logic for common Microsoft oauth issues
        if (retryCount < 2) {
          setRetryCount((prev) => prev + 1);
          setTimeout(() => {
            processAuth();
          }, 1000);
        } else {
          console.error("Authentication error:", err);
          setStatus("error");
        }
      }
    };

    processAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-50 dark:bg-slate-950">
      <div className="w-full max-w-md p-8 space-y-8 bg-white dark:bg-slate-900 rounded-2xl shadow-xl">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-r from-red-500 to-red-600 flex items-center justify-center mb-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {status === "processing" ? (
                // Loading icon
                <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
              ) : status === "error" ? (
                // Error icon
                <>
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12" y2="16" />
                </>
              ) : (
                // Success icon (checkmark)
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
              )}
            </svg>
          </div>

          <h1 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
            {status === "processing"
              ? retryCount > 0
                ? `Retrying Authentication (${retryCount}/2)`
                : "Processing Microsoft Login"
              : status === "error"
              ? "Authentication Error"
              : "Authentication Successful"}
          </h1>

          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {status === "processing"
              ? "Please wait while we authenticate your Microsoft account..."
              : status === "error"
              ? "We encountered a problem authenticating your Microsoft account."
              : `Redirecting to dashboard in ${countdown} seconds...`}
          </p>
        </div>

        {status === "processing" && (
          <div className="flex justify-center">
            <div className="animate-spin h-8 w-8 border-4 border-red-500 rounded-full border-t-transparent"></div>
          </div>
        )}

        {status === "success" && (
          <div className="mt-4">
            <button
              onClick={handleRedirect}
              className="mt-4 w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-400 font-medium text-sm transition-all duration-150"
            >
              Go to Dashboard Now
            </button>
          </div>
        )}

        {status === "error" && (
          <div className="p-4 border-l-4 border-red-500 bg-blue-50 dark:bg-blue-900/20 text-red-700 dark:text-blue-300 rounded">
            <p className="text-sm font-medium">
              {error || "Authentication failed"}
            </p>
            <div className="mt-4 flex space-x-3">
              <button
                onClick={() => router.push("/auth/login")}
                className="flex-1 justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 font-medium text-sm transition-all duration-150"
              >
                Return to Login
              </button>
              <button
                onClick={() => window.location.reload()}
                className="flex-1 justify-center items-center py-3 px-4 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 font-medium text-sm transition-all duration-150"
              >
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
