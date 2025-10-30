"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useAuth } from "@/contexts/auth-context";

// Route mapping for better breadcrumb titles
const routeTitleMap: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/courses": "Courses",
  "/events": "Events",
  "/my-activities": "My Activities",
  "/activity-logs": "Activity Logs",
  "/provider/dashboard": "Provider Dashboard",
  "/provider/courses": "My Courses",
  "/provider/students": "Students",
  "/provider/events": "Events",
  "/settings": "Settings",
  "/profile": "Profile",
};

export function SiteHeader() {
  const { user } = useAuth();
  const pathname = usePathname();
  const { isMobile } = useSidebar();
  const [searchOpen, setSearchOpen] = React.useState(false);
  const breadcrumbItems = React.useMemo(() => {
    const pathSegments = pathname.split("/").filter((segment) => segment);
    const items = [];

    // Always add "Home" as the base breadcrumb
    items.push({
      title: "Home",
      href: "/dashboard",
      isLast: pathname === "/dashboard",
    });

    // Special handling for provider routes
    const isProviderRoute = pathname.startsWith("/provider");
    if (isProviderRoute) {
      // For provider dashboard, just add "Dashboard" after Home
      if (pathname === "/provider/dashboard") {
        items.push({
          title: "Dashboard",
          href: "/provider/dashboard",
          isLast: true,
        });
      } else {
        // For other provider pages, build the breadcrumb path
        let currentPath = "";
        pathSegments.forEach((segment, index) => {
          currentPath += `/${segment}`;

          // Skip the base /provider segment
          if (currentPath === "/provider") {
            return;
          }

          // Get title from map or format the segment
          const title =
            routeTitleMap[currentPath] ||
            segment
              .split("-")
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(" ");

          items.push({
            title: title,
            href: currentPath,
            isLast: index === pathSegments.length - 1,
          });
        });
      }
    } else {
      // Handle non-provider routes
      let currentPath = "";
      pathSegments.forEach((segment, index) => {
        currentPath += `/${segment}`;

        // Skip if this is home (already added)
        if (currentPath === "/dashboard") {
          return;
        }

        // Get title from map or format the segment
        const title =
          routeTitleMap[currentPath] ||
          segment
            .split("-")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");

        items.push({
          title: title,
          href: currentPath,
          isLast: index === pathSegments.length - 1,
        });
      });
    }

    // Update the isLast flag for all items
    if (items.length > 0) {
      items.forEach((item) => (item.isLast = false));
      items[items.length - 1].isLast = true;
    }
    return items;
  }, [pathname]);

  const currentPageTitle =
    breadcrumbItems.length > 0
      ? breadcrumbItems[breadcrumbItems.length - 1].title
      : "Page";

  return (
    <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12 shadow-sm">
      <div className="flex w-full items-center justify-between px-4">
        {/* Left section */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <SidebarTrigger className="-ml-1 hover:bg-red-50 hover:text-red-600" />
          <Separator orientation="vertical" className="mr-2 h-4" />

          {/* Breadcrumb navigation */}
          <Breadcrumb className="hidden md:flex">
            <BreadcrumbList>
              {breadcrumbItems.map((item, index) => (
                <React.Fragment key={item.href + index}>
                  <BreadcrumbItem>
                    {item.isLast ? (
                      <BreadcrumbPage className="font-medium truncate max-w-xs">
                        {item.title}
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink
                        href={item.href}
                        className="hover:text-red-600 transition-colors truncate max-w-xs"
                      >
                        {item.title}
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                  {index < breadcrumbItems.length - 1 && (
                    <BreadcrumbSeparator />
                  )}
                </React.Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>

          {/* Mobile: Show current page title */}
          <div className="md:hidden flex items-center gap-2 min-w-0">
            <h1 className="font-semibold text-lg truncate">
              {currentPageTitle}
            </h1>
          </div>
        </div>
      </div>

      {/* Mobile search overlay */}
      {searchOpen && isMobile && (
        <div className="absolute top-full left-0 right-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b p-4 shadow-lg z-40">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={
                user?.role === "provider"
                  ? "Search courses, students..."
                  : "Search courses, events..."
              }
              className="w-full pl-8"
              autoFocus
              onBlur={() => setSearchOpen(false)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setSearchOpen(false);
                }
              }}
            />
          </div>
        </div>
      )}
    </header>
  );
}
