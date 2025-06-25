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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth, type UserRole } from "@/contexts/AuthContext";

interface NavItem {
  href: string;
  labelKey: string;
  icon: React.ElementType;
  authRequired?: boolean;
  allowedRoles?: UserRole[]; // Roles that can see this link
}

export function SidebarNav() {
  const pathname = usePathname();
  const { t } = useTranslation();
  const { currentUser, userProfile, isAuthServiceAvailable } = useAuth();

  const navItems: NavItem[] = [
    { href: "/homepage", labelKey: "nav.home", icon: HomeIcon },
    { href: "/", labelKey: "nav.aiAssistant", icon: Sparkles, authRequired: true, allowedRoles: ['admin', 'operator'] },
    { href: "/fleet-dashboard", labelKey: "nav.ownerDashboard", icon: LayoutDashboard, authRequired: true, allowedRoles: ['admin', 'operator'] },
    { href: "/driver-portal", labelKey: "nav.driverPortal", icon: UserCircle, authRequired: true, allowedRoles: ['driver'] },
    { href: "/customer-portal", labelKey: "nav.customerPortal", icon: Users, authRequired: true, allowedRoles: ['customer'] },
    { href: "/ecommerce-portal", labelKey: "nav.findYourVehicle", icon: Search }, // Accessible to all
    { href: "/road-rules", labelKey: "nav.roadRules", icon: BookText }, // Accessible to all
    { href: "/admin", labelKey: "nav.adminPanel", icon: Settings, authRequired: true, allowedRoles: ['admin'] },
  ];

  const isLinkActive = (itemHref: string) => {
    if (itemHref === "/") return pathname === "/";
    return pathname === itemHref || pathname.startsWith(`${itemHref}/`);
  };

  const filteredNavItems = navItems.filter(item => {
    // Show if authentication is not required
    if (!item.authRequired) {
      return true;
    }
    
    // If auth is required, user must be logged in
    if (currentUser && isAuthServiceAvailable && userProfile) {
        // If no specific roles are listed, show to any authenticated user
        if (!item.allowedRoles) {
            return true;
        }
        // If roles are specified, check if the user's role is included
        return item.allowedRoles.includes(userProfile.role);
    }

    // Hide otherwise
    return false;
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
