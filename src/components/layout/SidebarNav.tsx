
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
  BookText,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth, type UserRole } from "@/contexts/AuthContext";

interface NavItem {
  href: string;
  labelKey: string;
  icon: React.ElementType;
  allowedRoles?: UserRole[]; // Roles allowed to see this item. If undefined, visible to all authenticated or public.
  public?: boolean; // True if visible even when not logged in
}

export function SidebarNav() {
  const pathname = usePathname();
  const { t } = useTranslation();
  const { currentUser, userProfile, isAuthServiceAvailable } = useAuth();

  const navItems: NavItem[] = [
    { href: "/homepage", labelKey: "nav.home", icon: HomeIcon, public: true },
    { href: "/", labelKey: "nav.aiAssistant", icon: Sparkles, allowedRoles: ['admin', 'operator'] },
    { href: "/fleet-dashboard", labelKey: "nav.ownerDashboard", icon: LayoutDashboard, allowedRoles: ['admin', 'operator'] },
    { href: "/driver-portal", labelKey: "nav.driverPortal", icon: UserCircle, allowedRoles: ['driver', 'admin'] }, // Admin might want to see driver view
    { href: "/customer-portal", labelKey: "nav.customerPortal", icon: Users, public: true }, // Or allowedRoles: ['customer', 'admin'] if customer role exists
    { href: "/ecommerce-portal", labelKey: "nav.findYourVehicle", icon: Search, public: true },
    { href: "/road-rules", labelKey: "nav.roadRules", icon: BookText, public: true },
    { href: "/admin", labelKey: "nav.adminPanel", icon: Settings, allowedRoles: ['admin'] },
  ];

  const isLinkActive = (itemHref: string) => {
    if (itemHref === "/") return pathname === "/";
    return pathname === itemHref || pathname.startsWith(`${itemHref}/`);
  };
  
  const userRole = userProfile?.role;

  const filteredNavItems = navItems.filter(item => {
    if (item.public) return true; // Public items always visible
    if (!currentUser || !isAuthServiceAvailable) return false; // Auth-required items hidden if not logged in or auth unavailable
    if (!item.allowedRoles) return true; // If no specific roles, visible to all authenticated users
    return item.allowedRoles.includes(userRole); // Check if user's role is allowed
  });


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
            {t('truckNetIndia')}
          </span>
        </Link>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent className="p-2">
        <SidebarMenu>
          {filteredNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href} className="flex w-full">
                <SidebarMenuButton
                  variant="default"
                  size="default"
                  isActive={isLinkActive(item.href)}
                  tooltip={{
                    children: t(item.labelKey),
                    className: "group-data-[collapsible=icon]:block hidden",
                  }}
                  className={cn(
                    "justify-start w-full",
                    isLinkActive(item.href) ? "bg-sidebar-primary text-sidebar-primary-foreground" : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="group-data-[collapsible=icon]:hidden">
                    {t(item.labelKey)}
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
