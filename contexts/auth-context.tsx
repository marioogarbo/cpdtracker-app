"use client";

import api, { ApiErrorResponse, ApiErrorDetail } from "@/lib/api/api";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  AuthState,
  AuthContextType,
  LoginCredentials,
  RegisterCredentials,
  ResetPasswordCredentials,
  protectedPaths,
} from "../lib/types";
import { getCurrentSubscription } from "@/lib/api/subscriptions";

const INITIAL_STATE: AuthState = {
  user: null,
  isAuthenticated: false,
  isSubscribed: false,
  isLoading: true,
  error: null,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<AuthState>(INITIAL_STATE);
  const router = useRouter();

  // Hydrate from localStorage on mount, then revalidate in background
  useEffect(() => {
    // 1. Hydrate from localStorage if available
    const cachedUser =
      typeof window !== "undefined" ? localStorage.getItem("user") : null;
    const cachedIsSubscribed =
      typeof window !== "undefined"
        ? localStorage.getItem("isSubscribed")
        : null;
    if (cachedUser) {
      setState((prev) => ({
        ...prev,
        user: JSON.parse(cachedUser),
        isAuthenticated: true,
        isSubscribed: cachedIsSubscribed === "true",
        isLoading: false,
      }));
    }

    // 2. Always revalidate in the background
    const revalidate = async () => {
      try {
        // Parallelize user and subscription fetch
        const [userRes, subRes] = await Promise.all([
          api.get("/users/me/"),
          getCurrentSubscription(),
        ]);
        setState({
          user: userRes.data,
          isAuthenticated: true,
          isSubscribed: subRes?.is_active ?? false,
          isLoading: false,
          error: null,
        });
        // Update cache
        localStorage.setItem("user", JSON.stringify(userRes.data));
        localStorage.setItem(
          "isSubscribed",
          subRes?.is_active ? "true" : "false"
        );
      } catch {
        setState({
          user: null,
          isAuthenticated: false,
          isSubscribed: false,
          isLoading: false,
          error: null,
        });
        localStorage.removeItem("user");
        localStorage.removeItem("isSubscribed");
      }
    };
    revalidate();
  }, []);

  const setUser = useCallback(async () => {
    const res = await api.get("/users/me/");
    const subscriptionData = await getCurrentSubscription();

    // Check if user has an active subscription
    const isSubscribed = subscriptionData ? subscriptionData.is_active : false;

    return {
      user: res.data,
      isAuthenticated: true,
      isSubscribed,
      isLoading: false,
      error: null,
    };
  }, []);

  const handleApiError = useCallback(
    (error: unknown, fallbackMessage: string): string => {
      // Check if error is an object and has the 'error' property which itself is an object
      if (
        error &&
        typeof error === "object" &&
        "error" in error &&
        error.error && // Ensure error.error is not null/undefined
        typeof error.error === "object" &&
        "message" in error.error // Ensure error.error.message exists
      ) {
        const apiErrorResponse = error as ApiErrorResponse; // Type assertion after checks
        let displayMessage = apiErrorResponse.error.message;

        if (
          apiErrorResponse.error.details &&
          apiErrorResponse.error.details.length > 0
        ) {
          const detailMessages = apiErrorResponse.error.details
            .map((detail: ApiErrorDetail) => detail.message) // Just the message from detail
            .join("; ");
          if (detailMessages) {
            displayMessage += ` (Details: ${detailMessages})`;
          }
        }
        return displayMessage;
      }

      // Fallback for non-ApiErrorResponse errors
      if (error instanceof Error) {
        return error.message;
      }

      // If error is a string
      if (typeof error === "string") {
        return error;
      }

      // Final fallback
      return fallbackMessage;
    },
    []
  );

  const startLoading = useCallback(() => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
  }, []);

  const resetAuthState = useCallback((errorMessage: string | null = null) => {
    setState({
      user: null,
      isAuthenticated: false,
      isSubscribed: false,
      isLoading: false,
      error: errorMessage,
    });
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      startLoading();

      try {
        // try for loadUser
        const data = await setUser();
        setState(data);
      } catch {
        // catch for loadUser
        resetAuthState();
      }
    };

    const isProtectedRoute = () => {
      if (typeof window === "undefined") return false; // Ensure window is defined
      const { pathname } = window.location;
      return protectedPaths.some(
        (path: string) => pathname === path || pathname.startsWith(`${path}/`) // Explicitly type path
      );
    };

    if (typeof window !== "undefined") {
      if (isProtectedRoute()) {
        loadUser();
      } else {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    }
  }, [startLoading, setUser, resetAuthState]);

  useEffect(() => {
    if (!state.isAuthenticated) return;

    let refreshAttempts = 0;
    const maxRefreshAttempts = 3;
    const baseInterval = 4.5 * 60 * 1000;

    const refreshToken = async () => {
      try {
        await api.post("/auth/jwt/refresh/");
        refreshAttempts = 0;
      } catch {
        refreshAttempts++;
        if (refreshAttempts >= maxRefreshAttempts) {
          resetAuthState("Session expired. Please log in again.");
          router.push("/auth/login");
        }
      }
    };

    const refreshInterval = setInterval(refreshToken, baseInterval);

    return () => clearInterval(refreshInterval);
  }, [state.isAuthenticated, router, resetAuthState]);

  // Auth functions
  const login = async (credentials: LoginCredentials) => {
    startLoading();

    try {
      const success = await api.post("/auth/jwt/create/", credentials);

      if (success.status !== 200) {
        throw new Error("Login failed with status: " + success.status);
      }

      try {
        // Parallelize user and subscription fetch
        const [userRes, subRes] = await Promise.all([
          api.get("/users/me/"),
          getCurrentSubscription(),
        ]);
        setState({
          user: userRes.data,
          isAuthenticated: true,
          isSubscribed: subRes?.is_active ?? false,
          isLoading: false,
          error: null,
        });
        // Update cache
        localStorage.setItem("user", JSON.stringify(userRes.data));
        localStorage.setItem(
          "isSubscribed",
          subRes?.is_active ? "true" : "false"
        );

        // Role-based redirection
        if (userRes.data?.role === "provider") {
          router.push("/provider/dashboard");
        } else {
          router.push("/dashboard");
        }
      } catch {
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: "Failed to load user data after login.",
        }));
        localStorage.removeItem("user");
        localStorage.removeItem("isSubscribed");
      }
    } catch (error) {
      const errorMessage = handleApiError(
        error,
        "Login failed. Please check your credentials."
      );
      setState((prev) => ({ ...prev, isLoading: false, error: errorMessage }));
      localStorage.removeItem("user");
      localStorage.removeItem("isSubscribed");
    }
  };

  const register = async (userData: RegisterCredentials) => {
    startLoading();

    try {
      const res = await api.post("/auth/users/", {
        email: userData.email,
        first_name: userData.first_name,
        last_name: userData.last_name,
        password: userData.password,
        re_password: userData.re_password,
      });
      if (res.status !== 201) {
        throw new Error("Registration failed with status: " + res.status);
      }

      setState((prev) => ({ ...prev, isLoading: false, error: null }));
      localStorage.removeItem("user");
      localStorage.removeItem("isSubscribed");
    } catch (error) {
      const errorMessage = handleApiError(
        error,
        "Registration failed. Please try again."
      );
      setState((prev) => ({ ...prev, isLoading: false, error: errorMessage }));
      localStorage.removeItem("user");
      localStorage.removeItem("isSubscribed");
    }
  };

  // Extract common OAuth logic
  const handleOAuth = async (provider: string, code: string, state: string) => {
    startLoading();

    try {
      const base_url = process.env.NEXT_PUBLIC_API_URL;
      const url = `${base_url}/o/${provider}/callback?code=${code}&state=${state}`;

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        credentials: "include",
      });

      if (!response.ok) {
        throw Error;
      }

      const data = await setUser();
      setState(data);
    } catch (err) {
      const errorMessage = handleApiError(
        err,
        `OAuth authentication with ${provider} failed.`
      );
      resetAuthState(errorMessage);
    }
  };

  const googleAuth = async (code: string, state: string) => {
    await handleOAuth("google-oauth2", code, state);
  };

  const microsoftAuth = async (code: string, state: string) => {
    await handleOAuth("microsoft-graph", code, state);
  };

  const logout = async () => {
    setState((prev) => ({ ...prev, isLoading: true }));

    try {
      await api.post("/auth/logout/");
      setState({
        user: null,
        isAuthenticated: false,
        isSubscribed: false,
        isLoading: false,
        error: null,
      });
      localStorage.removeItem("user");
      localStorage.removeItem("isSubscribed");
      router.push("/auth/login");
    } catch {
      setState({
        user: null,
        isAuthenticated: false,
        isSubscribed: false,
        isLoading: false,
        error: "Logout failed. Please try again.",
      });
      localStorage.removeItem("user");
      localStorage.removeItem("isSubscribed");
    }
  };

  // Add method to refresh user data without changing auth state
  const refreshUserData = async () => {
    try {
      const res = await api.get("/users/me/");
      setState((prev) => ({ ...prev, user: res.data, isLoading: false }));
      return true;
    } catch (error) {
      const errorMessage = handleApiError(
        error,
        "Failed to refresh user data."
      );
      setState((prev) => ({ ...prev, isLoading: false, error: errorMessage }));
      return false;
    }
  };

  const resetPassword = async (data: ResetPasswordCredentials) => {
    startLoading();

    try {
      await api.post("/auth/users/reset_password_confirm/", data);
      setState((prev) => ({ ...prev, isLoading: false, error: null }));
    } catch (error) {
      const errorMessage = handleApiError(
        error,
        "Password reset failed. Please try again."
      );
      setState((prev) => ({ ...prev, isLoading: false, error: errorMessage }));
    }
  };

  const requestPasswordReset = async (email: string) => {
    startLoading();

    try {
      await api.post("/auth/users/reset_password/", { email });
      setState((prev) => ({ ...prev, isLoading: false, error: null }));
    } catch (error) {
      const errorMessage = handleApiError(
        error,
        "Requesting password reset failed. Please try again."
      );
      setState((prev) => ({ ...prev, isLoading: false, error: errorMessage }));
    }
  };

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  const value = {
    ...state,
    login,
    register,
    logout,
    resetPassword,
    requestPasswordReset,
    clearError,
    googleAuth,
    microsoftAuth,
    refreshUserData,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
