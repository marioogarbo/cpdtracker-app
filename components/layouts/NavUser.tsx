"use client";

import { User } from "@/lib/types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LogOutIcon, MoreVerticalIcon, SettingsIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface NavUserProps {
  user: User;
  logout: () => void;
}

export function NavUser({ user, logout }: NavUserProps) {
  const handleSettingsClick = () => {
    window.location.href = "/settings";
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div
          className="flex items-center gap-2 px-1 py-1.5 text-left text-sm cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg
          transition-all duration-200 ease-in-out"
        >
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-sm bg-red-500 text-white">
              {user?.first_name[0]}
              {user?.last_name[0]}
            </AvatarFallback>
          </Avatar>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">
              {user.first_name} {user.last_name}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {user.email}
            </span>
          </div>
          <MoreVerticalIcon className="ml-auto size-4" />
        </div>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        side={"right"}
        className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg mb-5"
      >
        {/* Dropdown Header */}
        <DropdownMenuLabel className="p-0 font-normal">
          <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
            <Avatar className="h-8 w-8 rounded-lg">
              <AvatarFallback className="text-sm bg-red-500 text-white">
                {user?.first_name[0]}
                {user?.last_name[0]}
              </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">
                {user.first_name} {user.last_name}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {user?.email}
              </span>
            </div>
          </div>
        </DropdownMenuLabel>

        {/* Dropdown Content */}
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={handleSettingsClick}>
            <SettingsIcon />
            Settings
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={logout}>
          <LogOutIcon />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
