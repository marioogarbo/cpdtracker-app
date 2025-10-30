"use client";

import type React from "react";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import {
  AlertCircle,
  CheckCircle,
  Loader2,
  ArrowRight,
  Mail,
} from "lucide-react";

export default function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [fieldTouched, setFieldTouched] = useState(false);
  const router = useRouter();

  const isEmailValid = email && /\S+@\S+\.\S+/.test(email);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isEmailValid) {
      return;
    }

    setIsSubmitting(true);

    try {
      setError(null);
      await requestPasswordReset(email);
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to send password reset email."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBlur = () => {
    setFieldTouched(true);
  };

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
                {success ? (
                  <CheckCircle className="h-8 w-8 text-white" />
                ) : (
                  <Mail className="h-8 w-8 text-white" />
                )}
              </div>
            </div>
            <h1 className="text-2xl font-bold text-center">Forgot Password</h1>
            <p className="text-center text-white/80 mt-1">
              {success
                ? "Check your email for reset instructions"
                : "Enter your email address and we'll send you a link to reset your password"}
            </p>
          </div>

          <div className="p-8">
            {error && (
              <div className="mb-6 flex items-center p-4 rounded-lg bg-red-50 border border-red-100 text-red-800">
                <div className="mr-3 bg-red-100 rounded-full p-1">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            )}

            {success ? (
              <div className="space-y-6">
                <div className="flex items-center p-4 rounded-lg bg-green-50 border border-green-100 text-green-800">
                  <div className="mr-3 bg-green-100 rounded-full p-1">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium">Email Sent!</h3>
                    <p className="text-sm text-green-700">
                      A password reset link has been sent to your email address
                      if it exists in our system.
                    </p>
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <p className="text-gray-600">
                    Please check your inbox and follow the instructions to reset
                    your password.
                  </p>
                  <p className="text-sm text-gray-500">
                    If you don&apos;t see the email, check your spam folder.
                  </p>
                </div>

                <button
                  onClick={() => router.push("/auth/login")}
                  className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 font-medium text-sm transition-all duration-150 group"
                >
                  <span>Back to Login</span>
                  <ArrowRight className="ml-2 h-5 w-5 transform transition-transform duration-150 ease-in-out group-hover:translate-x-1" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="email"
                    className="flex items-center text-sm font-medium text-gray-700 mb-1"
                  >
                    Email
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={handleBlur}
                      placeholder="name@example.com"
                      required
                      pattern="\S+@\S+\.\S+"
                      title="Please enter a valid email address"
                      className="appearance-none block w-full pl-10 pr-3 py-3 border border-gray-300  rounded-lg shadow-sm placeholder-gray-400 transition-all duration-300 focus:outline-none focus:border-red-500 hover:border-red-400 text-sm bg-white"
                      aria-invalid={fieldTouched && !isEmailValid}
                    />
                  </div>
                  {fieldTouched && !isEmailValid && (
                    <p className="mt-1 text-xs text-red-500 flex items-center">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      Please enter a valid email address
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !isEmailValid}
                  className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white font-medium text-sm transition-all duration-300 
                  ${
                    isEmailValid
                      ? "bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                      : "bg-red-300 cursor-not-allowed"
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />
                      Sending Email...
                    </>
                  ) : (
                    <div className="group flex items-center">
                      <span>Send Reset Link</span>
                      <ArrowRight className="ml-2 h-5 w-5 transform transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                    </div>
                  )}
                </button>

                <div className="text-center mt-4">
                  <p className="text-sm text-gray-600">
                    Remember your password?{" "}
                    <Link
                      href="/auth/login"
                      className="text-red-500 hover:text-red-600 font-medium transition-colors duration-200"
                    >
                      Back to login
                    </Link>
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} CPD Auto. All rights reserved.</p>
          <div className="flex justify-center space-x-4 mt-2">
            <a
              href="#"
              className="hover:text-gray-700 transition-colors duration-200"
            >
              Privacy
            </a>
            <a
              href="#"
              className="hover:text-gray-700 transition-colors duration-200"
            >
              Terms
            </a>
            <a
              href="#"
              className="hover:text-gray-700 transition-colors duration-200"
            >
              Contact
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
