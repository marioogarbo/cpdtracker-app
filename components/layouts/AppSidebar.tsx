"use client";

import * as React from "react";
import { NavPages } from "./NavPages";
import { NavUser } from "./NavUser";
import { LayoutDashboard, Flame, ListChecks, BookOpenCheck } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/auth-context";

// Navigation configuration for different user roles
const navigationConfig = {
  professional: [
    {
      title: "Dashboard",
      description: "Track your professional development progress",
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "My Activities",
      description: "View and manage your professional development activities",
      url: "/my-activities",
      icon: ListChecks,
    },
    {
      title: "CPD Catalog",
      description: "Browse available CPD activities",
      url: "/cpd-catalog",
      icon: BookOpenCheck,
    },
  ],
  provider: [
    {
      title: "Dashboard",
      description: "Manage your provider activities",
      url: "/provider/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "CPD Catalog",
      description: "Browse and manage CPD activities",
      url: "/provider/activity-catalog",
      icon: BookOpenCheck,
    },
  ],
};

export function AppSidebar() {
  const { user, logout } = useAuth();
  const { state } = useSidebar();

  // Determine navigation items based on user role
  const getNavigationItems = React.useMemo(() => {
    if (!user) return [];

    if (user.role === "provider") {
      return navigationConfig.provider;
    } else if (user.role === "professional") {
      return navigationConfig.professional;
    }

    // Default fallback
    return navigationConfig.professional;
  }, [user]);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("sidebar:state", state === "expanded" ? "true" : "false");
    }
  }, [state]);

  return (
    <Sidebar variant="inset" collapsible="icon" className="border-r-0">
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              asChild
            >
              <a href="/dashboard" className="flex items-center gap-2">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-gradient-to-br from-red-500 to-red-700 text-sidebar-primary-foreground">
                  <Flame className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">CPD Auto</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {user?.role === "provider"
                      ? "provider Portal"
                      : "Fire Safety Platform"}
                  </span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="flex flex-col gap-0">
        <NavPages items={getNavigationItems} userRole={user?.role} />
      </SidebarContent>

      {user && logout && (
        <SidebarFooter className="border-t border-sidebar-border">
          <NavUser user={user} logout={logout} />
        </SidebarFooter>
      )}

      <SidebarRail />
    </Sidebar>
  );
}
