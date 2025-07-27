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
  Siren,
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
  roadsideAssistance: { href: "/driver-portal/assistance", labelKey: "nav.roadsideAssistance", icon: Siren },
  customerPortal: { href: "/customer-portal", labelKey: "nav.customerPortal", icon: Users },
  findVehicle: { href: "/ecommerce-portal", labelKey: "nav.findYourVehicle", icon: Search },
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

// For MVP demo purposes, all users will see all portals.
const allPortals: NavItem[] = [
  navItems.home,
  navItems.aiAssistant,
  navItems.ownerDashboard,
  navItems.driverPortal,
  navItems.roadsideAssistance, // Added here for visibility in all roles during demo
  navItems.customerPortal,
  navItems.findVehicle,
  navItems.roadRules,
  navItems.adminPanel,
];


const navConfig: NavConfig = {
  public: allPortals,
  admin: allPortals,
  operator: allPortals,
  driver: allPortals,
  customer: allPortals,
};

// This function provides the navigation configuration to the UI components
export function getNavConfig(): NavConfig {
  return navConfig;
}
