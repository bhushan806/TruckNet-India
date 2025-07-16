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
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/contexts/AuthContext";

export interface NavItem {
  href: string;
  labelKey: string; // Key for translation
  icon: LucideIcon;
  roles: UserRole[]; // Roles that can see this item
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
    [key in UserRole | 'public']: NavItem[];
}

export function getNavConfig(): NavConfig {
    const config: NavConfig = {
        admin: [],
        operator: [],
        driver: [],
        customer: [],
        public: [],
    };

    ALL_NAV_ITEMS.forEach(item => {
        item.roles.forEach(role => {
            if (config[role]) {
                config[role].push(item);
            }
        });
    });

    // Public view for logged-out users
    config.public = [
        { href: "/homepage", labelKey: "nav.home", icon: HomeIcon, roles: [] },
        { href: "/ecommerce-portal", labelKey: "nav.findYourVehicle", icon: Search, roles: [] },
        { href: "/road-rules", labelKey: "nav.roadRules", icon: BookText, roles: [] },
    ];
    
    return config;
}
