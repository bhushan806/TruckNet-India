
// src/components/layout/SidebarNav.tsx
"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarHeader,
  SidebarContent,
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
  Truck, 
  Search, 
  BookText, // Added BookText
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from 'next/navigation'; 
import { useToast } from "@/hooks/use-toast"; 

const navItems = [
  { href: "/homepage", label: "Home", icon: HomeIcon },
  { href: "/", label: "AI Assistant", icon: Sparkles },
  { href: "/fleet-dashboard", label: "Owner", icon: LayoutDashboard },
  { href: "/driver-portal", label: "Driver Portal", icon: UserCircle },
  { href: "/customer-portal", label: "Customer Portal", icon: Users },
  { href: "/ecommerce-portal", label: "Find Your Vehicle", icon: Search },
  { href: "/road-rules", label: "Road Rules", icon: BookText }, // New item
  { href: "/admin", label: "Admin Panel", icon: Settings },
];

export function SidebarNav() {
  const pathname = usePathname();
  const router = useRouter(); 
  const { toast } = useToast(); 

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
                  isActive={pathname === item.href || (item.href === "/fleet-dashboard" && (pathname.startsWith("/fleet-dashboard/") || pathname === "/fleet-dashboard")) || (item.href === "/" && pathname === "/")}
                  tooltip={{
                    children: item.label,
                    className: "group-data-[collapsible=icon]:block hidden",
                  }}
                  className={cn(
                    "justify-start w-full",
                    (pathname === item.href || (item.href === "/fleet-dashboard" && (pathname.startsWith("/fleet-dashboard/") || pathname === "/fleet-dashboard")) || (item.href === "/" && pathname === "/")) ? "bg-sidebar-primary text-sidebar-primary-foreground" : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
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
    </>
  );
}
