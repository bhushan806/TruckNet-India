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
  Package,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/contexts/AuthContext";

export interface NavItem {
  href: string;
  labelKey: string; // Key for translation
  icon: LucideIcon;
}

// Define the full set of navigation items available in the application
const navItems = {
  home: { href: "/homepage", labelKey: "nav.home", icon: HomeIcon },
  aiAssistant: { href: "/", labelKey: "nav.aiAssistant", icon: Sparkles },
  ownerDashboard: { href: "/fleet-dashboard", labelKey: "nav.ownerDashboard", icon: LayoutDashboard },
  driverPortal: { href: "/driver-portal", labelKey: "nav.driverPortal", icon: UserCircle },
  customerPortal: { href: "/customer-portal", labelKey: "nav.customerPortal", icon: Users },
  findVehicle: { href: "/ecommerce-portal", labelKey: "nav.findYourVehicle", icon: Search },
  manageLoads: { href: "/fleet-dashboard/manage-loads", labelKey: "nav.manageLoads", icon: Package },
  roadRules: { href: "/road-rules", labelKey: "nav.roadRules", icon: BookText },
  adminPanel: { href: "/admin", labelKey: "nav.adminPanel", icon: Settings },
};

// Define the navigation structure for each user role and for public (logged-out) users
type NavConfig = {
  public: NavItem[];
  admin: NavItem[];
  operator: NavItem[];
  driver: NavItem[];
  customer: NavItem[];
};

const navConfig: NavConfig = {
  // --- Public (Logged-Out) User ---
  public: [
    navItems.home,
    navItems.findVehicle,
    navItems.roadRules,
  ],
  
  // --- Logged-In Users by Role ---
  admin: [
    navItems.home,
    navItems.aiAssistant,
    navItems.ownerDashboard,
    navItems.customerPortal,
    navItems.findVehicle,
    navItems.manageLoads,
    navItems.roadRules,
    navItems.adminPanel,
  ],
  
  operator: [
    navItems.home,
    navItems.aiAssistant,
    navItems.ownerDashboard,
    navItems.customerPortal,
    navItems.findVehicle,
    navItems.manageLoads,
    navItems.roadRules,
  ],
  
  driver: [
    navItems.home,
    navItems.aiAssistant,
    navItems.driverPortal,
    navItems.findVehicle,
    navItems.manageLoads,
    navItems.roadRules,
  ],
  
  customer: [
    navItems.home,
    navItems.aiAssistant,
    navItems.customerPortal,
    navItems.findVehicle,
    navItems.roadRules,
  ],
};

// This function provides the navigation configuration to the UI components
export function getNavConfig(): NavConfig {
  return navConfig;
}
