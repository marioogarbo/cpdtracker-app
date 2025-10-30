"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./auth-context";

export default function ProtectedSubscriptionRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isSubscribed, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push("/auth/login");
      } else if (!isSubscribed) {
        router.push("/pricing");
      }
    }
  }, [isAuthenticated, isSubscribed, isLoading, router]);

  return isAuthenticated && isSubscribed ? <>{children}</> : null;
}
