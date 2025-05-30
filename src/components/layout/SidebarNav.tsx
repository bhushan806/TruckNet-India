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
  LogIn,
  Briefcase, 
  LogOut, // Added LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "AI Assistant", icon: Sparkles },
  { href: "/fleet-dashboard", label: "Fleet Dashboard", icon: LayoutDashboard },
  { href: "/owner-portal", label: "Owner Portal", icon: Briefcase },
  { href: "/driver-portal", label: "Driver Portal", icon: UserCircle },
  { href: "/customer-portal", label: "Customer Portal", icon: Users },
  { href: "/admin", label: "Admin Panel", icon: Settings },
];

const authNavItems = [
   { href: "/login", label: "Login", icon: LogIn },
  // { href: "/signup", label: "Sign Up", icon: UserPlus }, // Example for future
];


export function SidebarNav() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = React.useState(false); // Placeholder for auth state

  // Placeholder for actual login/logout logic
  const handleLogout = () => {
    console.log("Logout clicked");
    setIsLoggedIn(false);
    // router.push('/login'); // If using next/navigation
  };

  const handleLogin = () => { // For demonstration, to toggle state
    setIsLoggedIn(true);
  }


  return (
    <>
      <SidebarHeader className="p-4">
        <Link href="/" className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-full hover:bg-sidebar-accent group-data-[collapsible=icon]:mx-auto"
            // Removed asChild as the Button itself is the clickable element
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
          {!isLoggedIn && authNavItems.map((item) => (
             <SidebarMenuItem key={item.href}>
               <Link href={item.href} className="flex w-full" onClick={item.href === '/login' ? handleLogin : undefined}>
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
          {isLoggedIn && (
            <SidebarMenuItem>
              <SidebarMenuButton
                variant="default"
                size="default"
                tooltip={{
                  children: "Logout",
                  className: "group-data-[collapsible=icon]:block hidden",
                }}
                className="justify-start w-full hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                onClick={handleLogout} 
              >
                <LogOut className="h-5 w-5" />
                <span className="group-data-[collapsible=icon]:hidden">
                  Logout
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
