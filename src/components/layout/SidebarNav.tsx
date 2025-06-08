
// src/components/layout/SidebarNav.tsx
"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarHeader,
  SidebarContent,
  // Removed: SidebarFooter, // No longer needed if logout is removed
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
  // Removed: LogOut, // No longer used here
  Truck, 
  ShoppingCart, 
  Search, // Added Search icon, consistent with ecommerce-portal title
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from 'next/navigation'; // Added for potential future use, or if other items need it
import { useToast } from "@/hooks/use-toast"; // Added for potential future use

const navItems = [
  { href: "/homepage", label: "Home", icon: HomeIcon },
  { href: "/", label: "AI Assistant", icon: Sparkles },
  { href: "/fleet-dashboard", label: "Owner", icon: LayoutDashboard },
  { href: "/driver-portal", label: "Driver Portal", icon: UserCircle },
  { href: "/customer-portal", label: "Customer Portal", icon: Users },
  { href: "/ecommerce-portal", label: "Find Your Vehicle", icon: Search }, // Changed icon to Search
  { href: "/admin", label: "Admin Panel", icon: Settings },
];

export function SidebarNav() {
  const pathname = usePathname();
  const router = useRouter(); // Initialize router, might be used for other actions
  const { toast } = useToast(); // Initialize toast, might be used for other actions

  // Placeholder for actual auth logic or other actions if needed
  // const handleSomeAction = () => {
  //   console.log("Some action clicked");
  // };

  return (
    <>
      <SidebarHeader className="p-4">
        <Link href="/homepage" className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-full hover:bg-sidebar-accent group-data-[collapsible=icon]:mx-auto"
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
      {/* Removed SidebarSeparator and SidebarFooter containing the logout button */}
    </>
  );
}

