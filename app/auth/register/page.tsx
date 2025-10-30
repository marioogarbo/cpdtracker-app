"use client";

import type React from "react";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import type { RegisterCredentials } from "@/lib/types";

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    re_password: "",
  });
  const [isFormValid, setIsFormValid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [passwordStrength, setPasswordStrength] = useState<{
    score: number;
    feedback: string;
  }>({ score: 0, feedback: "" });

  // Check form validity whenever form data changes
  useEffect(() => {
    const { first_name, last_name, email, password, re_password } = formData;

    const isValid =
      first_name.trim() !== "" &&
      last_name.trim() !== "" &&
      email.trim() !== "" &&
      /\S+@\S+\.\S+/.test(email) &&
      password.length >= 8 &&
      password === re_password;

    setIsFormValid(isValid);
  }, [formData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "password") {
      setPasswordStrength(checkPasswordStrength(value));
    }
  };

  const checkPasswordStrength = (password: string) => {
    // Simple password strength checker
    let score = 0;
    let feedback = "";

    if (password.length >= 8) score += 1;
    if (password.match(/[A-Z]/)) score += 1;
    if (password.match(/[a-z]/)) score += 1;
    if (password.match(/[0-9]/)) score += 1;
    if (password.match(/[^A-Za-z0-9]/)) score += 1;

    if (score === 0) feedback = "Very weak";
    else if (score === 1) feedback = "Weak";
    else if (score === 2) feedback = "Fair";
    else if (score === 3) feedback = "Good";
    else if (score === 4) feedback = "Strong";
    else feedback = "Very strong";

    return { score, feedback };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isFormValid) {
      return;
    }

    setIsSubmitting(true);

    try {
      await registerUser(formData as RegisterCredentials);

      setFormData({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        re_password: "",
      });
      setPasswordStrength({ score: 0, feedback: "" });
      setIsFormValid(false);

      window.location.href = "/auth/login?registered=true";
    } catch (err) {
      const errorData = err as any;
      let errorMessage = "Registration failed";

      if (errorData?.data?.password && Array.isArray(errorData.data.password)) {
        errorMessage = `Password: ${errorData.data.password[0]}`;
      } else if (errorData?.data?.email && Array.isArray(errorData.data.email)) {
        errorMessage = `Email: ${errorData.data.email[0]}`;
      } else if (
        errorData?.data?.non_field_errors &&
        Array.isArray(errorData.data.non_field_errors)
      ) {
        errorMessage = errorData.data.non_field_errors[0];
      } else if (errorData?.data?.detail) {
        errorMessage = errorData.data.detail;
      } else if (typeof errorData === "string") {
        errorMessage = errorData;
      }

      toast.error("Registration failed", { description: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-8 relative bg-gray-50">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden w-full max-w-md mx-auto">
          <div className="px-8 py-6 bg-red-500 text-white">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-white"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M19 8v6"></path>
                  <path d="M16 11h6"></path>
                </svg>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-center">Create an account</h1>
            <p className="text-center text-white/80 mt-1">
              Enter your details to create a new account
            </p>
          </div>

          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="first_name"
                    className="flex items-center text-sm font-medium text-gray-700  mb-1"
                  >
                    First Name
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <input
                    id="first_name"
                    name="first_name"
                    type="text"
                    placeholder="John"
                    value={formData.first_name}
                    onChange={handleChange}
                    required
                    className="appearance-none block w-full px-3 py-3 border border-gray-300  rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:border-red-500 hover:border-red-400 transition-all duration-300  text-sm bg-white "
                  />
                </div>
                <div>
                  <label
                    htmlFor="last_name"
                    className="flex items-center text-sm font-medium text-gray-700  mb-1"
                  >
                    Last Name
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  <input
                    id="last_name"
                    name="last_name"
                    type="text"
                    placeholder="Doe"
                    value={formData.last_name}
                    onChange={handleChange}
                    required
                    className="appearance-none block w-full px-3 py-3 border border-gray-300  rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:border-red-500 hover:border-red-400 transition-all duration-300  text-sm bg-white "
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="flex items-center text-sm font-medium text-gray-700  mb-1"
                >
                  Email
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg
                      className="h-5 w-5 text-gray-400"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                      <polyline points="22,6 12,13 2,6"></polyline>
                    </svg>
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    required
                    pattern="\S+@\S+\.\S+"
                    title="Please enter a valid email address"
                    className="appearance-none block w-full pl-10 pr-3 py-3 border border-gray-300  rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:border-red-500 hover:border-red-400 transition-all duration-300  text-sm bg-white "
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="flex items-center text-sm font-medium text-gray-700  mb-1"
                >
                  Password
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg
                      className="h-5 w-5 text-gray-400"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    title="Password must be at least 8 characters"
                    className="appearance-none block w-full pl-10 pr-10 py-3 border border-gray-300  rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:border-red-500 hover:border-red-400 transition-all duration-300  text-sm bg-white "
                  />
                </div>
                <div className="mt-1">
                  {formData.password && (
                    <div className="space-y-1">
                      <div className="flex gap-1 h-1">
                        {[1, 2, 3, 4, 5].map((index) => (
                          <div
                            key={index}
                            className={`h-full flex-1 rounded-full ${
                              passwordStrength.score >= index
                                ? [
                                    "bg-red-500",
                                    "bg-orange-500",
                                    "bg-yellow-500",
                                    "bg-green-400",
                                    "bg-green-600",
                                  ][Math.min(passwordStrength.score, 4)]
                                : "bg-gray-200 "
                            }`}
                          ></div>
                        ))}
                      </div>
                      <p className="text-xs text-gray-500  flex justify-between">
                        <span>Must be at least 8 characters</span>
                        {passwordStrength.feedback && (
                          <span
                            className={`font-medium ${
                              passwordStrength.score <= 1
                                ? "text-red-500"
                                : passwordStrength.score <= 2
                                ? "text-orange-500"
                                : passwordStrength.score <= 3
                                ? "text-yellow-500"
                                : "text-green-500"
                            }`}
                          >
                            {passwordStrength.feedback}
                          </span>
                        )}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="re_password"
                  className="flex items-center text-sm font-medium text-gray-700  mb-1"
                >
                  Confirm Password
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg
                      className="h-5 w-5 text-gray-400"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                  </div>
                  <input
                    id="re_password"
                    name="re_password"
                    type="password"
                    value={formData.re_password}
                    onChange={handleChange}
                    required
                    className="appearance-none block w-full pl-10 pr-10 py-3 border border-gray-300  rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:border-red-500 hover:border-red-400 transition-all duration-300  text-sm bg-white "
                  />
                </div>
                {formData.password &&
                  formData.re_password &&
                  formData.password !== formData.re_password && (
                    <p className="mt-1 text-xs text-red-500">Passwords do not match</p>
                  )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:red-indigo-500 font-medium text-sm transition-all duration-300 hover:scale-[1.01] hover:shadow-md group"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Creating Account...
                  </>
                ) : (
                  <>
                    <span>Create Account</span>
                    <svg
                      className="ml-2 h-5 w-5 transform transition-transform duration-150 ease-in-out group-hover:translate-x-1"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </>
                )}
              </button>
            </form>
            <div className="pt-6 text-center">
              <p className="text-sm text-gray-600 ">
                Already have an account?{" "}
                <Link
                  href="/auth/login"
                  className="text-red-500 hover:text-red-600  font-medium"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-gray-500 ">
          <p>© {new Date().getFullYear()} CPD Auto. All rights reserved.</p>
          <div className="flex justify-center space-x-4 mt-2">
            <a href="#" className="hover:text-gray-700 ">
              Privacy
            </a>
            <a href="#" className="hover:text-gray-700 ">
              Terms
            </a>
            <a href="#" className="hover:text-gray-700 ">
              Contact
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
