
// src/components/layout/SidebarNav.tsx
"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  LayoutDashboard,
  UserCircle,
  Users,
  Settings,
  HomeIcon,
  LogOut, // Added for consistency
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/homepage", label: "Home", icon: HomeIcon },
  { href: "/", label: "AI Assistant", icon: Sparkles },
  { href: "/fleet-dashboard", label: "Owner", icon: LayoutDashboard },
  { href: "/driver-portal", label: "Driver Portal", icon: UserCircle },
  { href: "/customer-portal", label: "Customer Portal", icon: Users },
  { href: "/admin", label: "Admin Panel", icon: Settings },
];

export function SidebarNav() {
  const pathname = usePathname();

  // Placeholder for actual auth logic
  const handleLogout = () => {
    console.log("Logout clicked");
    // router.push('/login'); // Example redirect
  };

  return (
    <>
      <SidebarHeader className="p-4">
        <Link href="/homepage" className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-full hover:bg-sidebar-accent group-data-[collapsible=icon]:mx-auto"
            asChild // Make Button a Slot to correctly wrap the SVG
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 60 60"
              fill="currentColor"
              className="h-7 w-7 text-primary"
            >
              <path d="M10 10 H50 V20 H35 V50 H25 V20 H10 V10 Z" />
            </svg>
          </Button>
          <span className="text-lg font-semibold text-sidebar-foreground group-data-[collapsible=icon]:hidden">
            TruckNet India
          </span>
        </Link>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent className="p-2">
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href} className="flex w-full">
                <SidebarMenuButton
                  variant="default"
                  size="default"
                  isActive={pathname === item.href}
                  tooltip={{
                    children: item.label,
                    className: "group-data-[collapsible=icon]:block hidden",
                  }}
                  className={cn(
                    "justify-start w-full",
                    pathname === item.href ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="group-data-[collapsible=icon]:hidden">
                    {item.label}
                  </span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter className="p-2">
        {/* Example: Logout button, only shown if logged in */}
        {/* This is a placeholder; actual auth logic would determine its visibility */}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              variant="default"
              size="default"
              tooltip={{
                children: "Logout",
                className: "group-data-[collapsible=icon]:block hidden",
              }}
              className={cn(
                "justify-start w-full hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
              onClick={handleLogout} // Attach onClick directly
            >
              <LogOut className="h-5 w-5" />
              <span className="group-data-[collapsible=icon]:hidden">
                Logout
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
