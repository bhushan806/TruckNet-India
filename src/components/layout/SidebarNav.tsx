// src/components/layout/SidebarNav.tsx
"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sidebar,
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
  Truck,
  Sparkles,
  LayoutDashboard,
  UserCircle,
  Users,
  Settings,
  LogIn, // Changed from LogOut
  Briefcase, // Example for potential future "Owner" or "Fleet Manager" specific section
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "AI Assistant", icon: Sparkles },
  { href: "/fleet-dashboard", label: "Fleet Dashboard", icon: LayoutDashboard },
  { href: "/driver-portal", label: "Driver Portal", icon: UserCircle },
  { href: "/customer-portal", label: "Customer Portal", icon: Users }, // For "Industrial" clients
  { href: "/admin", label: "Admin Panel", icon: Settings }, // For "Owners/Admins"
];

const authNavItems = [
   { href: "/login", label: "Login", icon: LogIn },
  // { href: "/signup", label: "Sign Up", icon: UserPlus }, // Example for future
];


export function SidebarNav() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader className="p-4">
        <Link href="/" className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-full hover:bg-sidebar-accent group-data-[collapsible=icon]:mx-auto"
            asChild // To make the Button act as a Slot for Link's <a>
          >
            <Truck className="h-7 w-7 text-primary" />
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
        <SidebarMenu>
          {authNavItems.map((item) => (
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
                    "justify-start w-full hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                     pathname === item.href ? "bg-sidebar-accent text-sidebar-accent-foreground" : ""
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
          {/* Placeholder for actual Logout button post-authentication */}
          {/* <SidebarMenuItem>
            <SidebarMenuButton
              variant="default"
              size="default"
              tooltip={{
                children: "Logout",
                className: "group-data-[collapsible=icon]:block hidden",
              }}
              className="justify-start w-full hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              onClick={() => console.log("Logout clicked")} 
            >
              <LogOut className="h-5 w-5" />
              <span className="group-data-[collapsible=icon]:hidden">
                Logout
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem> */}
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
