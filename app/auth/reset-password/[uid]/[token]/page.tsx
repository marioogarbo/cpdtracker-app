"use client";

import type React from "react";
import { useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useRouter, useParams } from "next/navigation";
import { AlertCircle, CheckCircle, Loader2, ArrowRight, Lock } from "lucide-react";

export default function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [formData, setFormData] = useState({
    new_password: "",
    re_new_password: "",
  });

  const router = useRouter();
  const params = useParams();
  const uid = params.uid as string;
  const token = params.token as string;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) {
      setError(null);
    }
  };

  const isFormValid =
    formData.new_password.length >= 8 &&
    formData.re_new_password === formData.new_password;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) {
      return;
    }

    setIsSubmitting(true);
    try {
      await resetPassword({
        uid,
        token,
        new_password: formData.new_password,
        re_new_password: formData.re_new_password,
      });

      setSuccess(true);
      window.location.href = "/auth/login?reset=true";
    } catch (err: any) {
      if (err?.data?.new_password) {
        setError(err.data.new_password[0]);
      } else {
        setError(err instanceof Error ? err.message : "Failed to reset password.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-8 relative bg-gray-50">
      {/* Content container */}
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden w-full max-w-md mx-auto">
          <div className="px-8 py-6 bg-red-500 text-white">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                {success ? (
                  <CheckCircle className="h-8 w-8 text-white" />
                ) : (
                  <Lock className="h-8 w-8 text-white" />
                )}
              </div>
            </div>
            <h1 className="text-2xl font-bold text-center">Reset Password</h1>
            <p className="text-center text-white/80 mt-1">
              Create a new secure password for your account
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
                    <h3 className="font-medium">Success!</h3>
                    <p className="text-sm text-green-700">
                      Your password has been successfully reset.
                    </p>
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <p className="text-gray-600">
                    You can now log in to your account with your new password.
                  </p>
                </div>

                <button
                  onClick={() => router.push("/auth/login?reset=true")}
                  className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 font-medium text-sm transition-all duration-150 group"
                >
                  <span>Proceed to Login</span>
                  <ArrowRight className="ml-2 h-5 w-5 transform transition-transform duration-150 ease-in-out group-hover:translate-x-1" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="new_password"
                    className="flex items-center text-sm font-medium text-gray-700 mb-1"
                  >
                    New Password
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="new_password"
                      name="new_password"
                      type="password"
                      value={formData.new_password}
                      onChange={handleChange}
                      minLength={8}
                      required
                      className="appearance-none block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 transition-all duration-300 focus:outline-none focus:border-red-500 hover:border-red-400 text-sm bg-white"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Must be at least 8 characters
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="re_new_password"
                    className="flex items-center text-sm font-medium text-gray-700 mb-1"
                  >
                    Confirm New Password
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="re_new_password"
                      name="re_new_password"
                      type="password"
                      value={formData.re_new_password}
                      onChange={handleChange}
                      required
                      className="appearance-none block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 transition-all duration-300 focus:outline-none focus:border-red-500 hover:border-red-400 text-sm bg-white"
                    />
                  </div>
                  {formData.new_password &&
                    formData.re_new_password &&
                    formData.new_password !== formData.re_new_password && (
                      <p className="mt-1 text-xs text-red-500 flex items-center">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Passwords do not match
                      </p>
                    )}
                </div>

                <button
                  type="submit"
                  disabled={!isFormValid || isSubmitting}
                  className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white font-medium text-sm transition-all duration-300 
                  ${
                    isFormValid
                      ? "bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                      : "bg-red-300 cursor-not-allowed"
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />
                      Resetting Password...
                    </>
                  ) : (
                    <div className="group flex items-center">
                      <span>Reset Password</span>
                      <ArrowRight className="ml-2 h-5 w-5 transform transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                    </div>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
        {/* End reset password form UI */}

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
