import { type NextRequest, NextResponse } from "next/server";
import * as jose from "jose";
import {
  providerPaths,
  professionalPaths,
  protectedPaths,
  publicRoutes,
} from "./lib/types";

// Helper function to check if a path matches any pattern in a list
function matchesPattern(pathname: string, patterns: string[]): boolean {
  return patterns.some((pattern) => {
    if (pathname === pattern) return true;

    if (pathname.startsWith(`${pattern}/`)) return true;

    return false;
  });
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasAccessToken = request.cookies.has("access");
  const hasRefreshToken = request.cookies.has("refresh");
  const isAuthenticated = hasAccessToken && hasRefreshToken;

  const isPublicPath = matchesPattern(pathname, publicRoutes);
  const isProtectedPath = matchesPattern(pathname, protectedPaths);
  const isProfessionalPath = matchesPattern(pathname, professionalPaths);
  const isProviderPath = matchesPattern(pathname, providerPaths);

  if (isAuthenticated && isPublicPath) {
    try {
      const accessToken = request.cookies.get("access")?.value;

      if (accessToken) {
        const decodedToken = jose.decodeJwt(accessToken);
        const userRole = decodedToken.role;

        if (userRole === "provider") {
          return NextResponse.redirect(new URL("/provider/dashboard", request.url));
        } else {
          return NextResponse.redirect(new URL("/dashboard", request.url));
        }
      }
    } catch (error) {
      console.error("Token decoding error:", error);
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (!isAuthenticated && isProtectedPath) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  if (isAuthenticated && (isProviderPath || isProfessionalPath)) {
    try {
      const accessToken = request.cookies.get("access")?.value;

      if (accessToken) {
        const decodedToken = jose.decodeJwt(accessToken);
        const userRole = decodedToken.role;

        if (userRole === "provider" && isProfessionalPath) {
          return NextResponse.redirect(new URL("/provider/dashboard", request.url));
        }

        if (userRole === "professional" && isProviderPath) {
          return NextResponse.redirect(new URL("/dashboard", request.url));
        }
      }
    } catch (error) {
      console.error("Token decoding error:", error);
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|public/).*)"],
};
