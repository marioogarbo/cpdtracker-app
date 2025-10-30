"use client";

import { Loader2, AlertCircle, CheckCircle, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api/api";
import { useParams } from "next/navigation";
import { toast } from "sonner";

export default function ActivationPage() {
  const params = useParams();
  const uid = params.uid as string;
  const token = params.token as string;

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);

  const activateAccount = useCallback(async () => {
    try {
      setStatus("loading");
      if (isRetrying) {
        setIsRetrying(false);
      }

      await api.post("/auth/users/activation/", {
        uid,
        token,
      });

      setStatus("success");
      toast.success("Account activated successfully!");
    } catch {
      setStatus("error");
      setError("Account activation failed. The link may be invalid or expired.");
      toast.error("Account activation failed", {
        description: "The link may be invalid or expired.",
      });
    }
  }, [uid, token, isRetrying]);

  useEffect(() => {
    activateAccount();
  }, [activateAccount]);

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-8 relative bg-gray-50">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden -z-10">
        <div className="absolute top-0 -left-4 w-96 h-96 bg-red-500/10 rounded-full filter blur-3xl opacity-70"></div>
        <div className="absolute -bottom-8 right-0 w-96 h-96 bg-red-500/10 rounded-full filter blur-3xl opacity-70"></div>

        {/* Animated gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-red-50/40 via-white/0 to-red-50/40 opacity-80"></div>

        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cg fill='%239C92AC' fillOpacity='0.2'%3E%3Cpath d='M0 0h40v40H0V0zm20 20h20v20H20V20zM0 20h20v20H0V20z'/%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: "30px 30px",
          }}
        ></div>
      </div>

      {/* Content container */}
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden w-full max-w-md mx-auto">
          <div className="px-8 py-6 bg-red-500 text-white">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                {status === "loading" ? (
                  <Loader2 className="h-8 w-8 animate-spin text-white" />
                ) : status === "success" ? (
                  <CheckCircle className="h-8 w-8 text-white" />
                ) : (
                  <AlertCircle className="h-8 w-8 text-white" />
                )}
              </div>
            </div>
            <h1 className="text-2xl font-bold text-center">Account Activation</h1>
            <p className="text-center text-white/80 mt-1">
              {status === "loading"
                ? "We're activating your account..."
                : status === "success"
                ? "Your account has been activated!"
                : "There was a problem activating your account"}
            </p>
          </div>

          <div className="p-8">
            {status === "loading" && (
              <div className="flex flex-col items-center justify-center space-y-6 py-8">
                <div className="relative w-20 h-20">
                  <div className="absolute inset-0 rounded-full border-4 border-gray-200 opacity-25"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-t-red-500 animate-spin"></div>
                </div>
                <div className="text-center space-y-2">
                  <p className="text-lg font-medium text-gray-700">
                    Activating your account
                  </p>
                  <p className="text-sm text-gray-500">This will only take a moment...</p>
                </div>
              </div>
            )}

            {status === "success" && (
              <div className="space-y-6 py-4">
                <div className="flex items-center p-4 rounded-lg bg-green-50 border border-green-100 text-green-800">
                  <div className="mr-3 bg-green-100 rounded-full p-1">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium">Success!</h3>
                    <p className="text-sm text-green-700">
                      Your account has been successfully activated.
                    </p>
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <p className="text-gray-600">
                    You can now log in to your account and start using our services.
                  </p>
                </div>

                <Link
                  href="/auth/login?activated=true"
                  className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 font-medium text-sm transition-all duration-150 group"
                >
                  <span>Proceed to Login</span>
                  <ArrowRight className="ml-2 h-5 w-5 transform transition-transform duration-150 ease-in-out group-hover:translate-x-1" />
                </Link>
              </div>
            )}

            {status === "error" && (
              <div className="space-y-6 py-4">
                <div className="flex items-center p-4 rounded-lg bg-red-50 border border-red-100 text-red-800">
                  <div className="mr-3 bg-red-100 rounded-full p-1">
                    <AlertCircle className="h-5 w-5 text-red-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium">Activation Failed</h3>
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>

                <div className="flex justify-center space-x-4">
                  <Link
                    href="/auth/login"
                    className="flex-1 flex justify-center items-center py-3 px-4 border border-gray-300 rounded-lg shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 font-medium text-sm transition-all duration-150"
                  >
                    Back to Login
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} CPD Auto. All rights reserved.</p>
          <div className="flex justify-center space-x-4 mt-2">
            <a href="#" className="hover:text-gray-700 transition-colors duration-200">
              Privacy
            </a>
            <a href="#" className="hover:text-gray-700 transition-colors duration-200">
              Terms
            </a>
            <a href="#" className="hover:text-gray-700 transition-colors duration-200">
              Contact
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
