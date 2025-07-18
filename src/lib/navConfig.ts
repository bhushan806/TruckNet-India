// src/lib/navConfig.ts
import {
  Sparkles,
  LayoutDashboard,
  UserCircle,
  Users,
  Settings,
  HomeIcon,
  Search,
  BookText,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/contexts/AuthContext";

export interface NavItem {
  href: string;
  labelKey: string; // Key for translation
  icon: LucideIcon;
  roles: UserRole[]; // Kept for reference, but won't be used for filtering logged-in users
}

// Centralized navigation configuration
const ALL_NAV_ITEMS: NavItem[] = [
  { href: "/homepage", labelKey: "nav.home", icon: HomeIcon, roles: ['admin', 'operator', 'driver', 'customer'] },
  { href: "/", labelKey: "nav.aiAssistant", icon: Sparkles, roles: ['admin', 'operator', 'driver', 'customer'] },
  { href: "/fleet-dashboard", labelKey: "nav.ownerDashboard", icon: LayoutDashboard, roles: ['admin', 'operator'] },
  { href: "/driver-portal", labelKey: "nav.driverPortal", icon: UserCircle, roles: ['driver'] },
  { href: "/customer-portal", labelKey: "nav.customerPortal", icon: Users, roles: ['customer'] },
  { href: "/ecommerce-portal", labelKey: "nav.findYourVehicle", icon: Search, roles: ['admin', 'operator', 'driver', 'customer'] },
  { href: "/road-rules", labelKey: "nav.roadRules", icon: BookText, roles: ['admin', 'operator', 'driver', 'customer'] },
  { href: "/admin", labelKey: "nav.adminPanel", icon: Settings, roles: ['admin'] },
];

type NavConfig = {
    // A single list for all logged-in users
    loggedIn: NavItem[];
    // A separate list for logged-out (public) users
    public: NavItem[];
}

// This function now returns a simplified structure with one menu for logged-in users
// and one for public (logged-out) users.
export function getNavConfig(): NavConfig {
    // Define the public (logged-out) view
    const publicNav = [
        { href: "/homepage", labelKey: "nav.home", icon: HomeIcon, roles: [] },
        { href: "/ecommerce-portal", labelKey: "nav.findYourVehicle", icon: Search, roles: [] },
        { href: "/road-rules", labelKey: "nav.roadRules", icon: BookText, roles: [] },
    ];

    // Define a unified list for ALL logged-in users, removing duplicates
    const loggedInNav = [
        { href: "/homepage", labelKey: "nav.home", icon: HomeIcon, roles: ['admin', 'operator', 'driver', 'customer'] },
        { href: "/", labelKey: "nav.aiAssistant", icon: Sparkles, roles: ['admin', 'operator', 'driver', 'customer'] },
        { href: "/fleet-dashboard", labelKey: "nav.ownerDashboard", icon: LayoutDashboard, roles: ['admin', 'operator'] },
        { href: "/driver-portal", labelKey: "nav.driverPortal", icon: UserCircle, roles: ['driver'] },
        { href: "/customer-portal", labelKey: "nav.customerPortal", icon: Users, roles: ['customer'] },
        { href: "/ecommerce-portal", labelKey: "nav.findYourVehicle", icon: Search, roles: ['admin', 'operator', 'driver', 'customer'] },
        { href: "/road-rules", labelKey: "nav.roadRules", icon: BookText, roles: ['admin', 'operator', 'driver', 'customer'] },
        { href: "/admin", labelKey: "nav.adminPanel", icon: Settings, roles: ['admin'] },
    ];
    
    return {
        loggedIn: loggedInNav,
        public: publicNav,
    };
}
