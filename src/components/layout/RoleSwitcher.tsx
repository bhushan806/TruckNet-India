// src/components/layout/RoleSwitcher.tsx
"use client";

import React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ChevronDown, UserSquare, Check } from 'lucide-react';
import { useAuth, type UserRole } from "@/contexts/AuthContext";
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function RoleSwitcher() {
  const { userProfile, activeRole, setActiveRole, loading } = useAuth();
  const router = useRouter();

  if (loading || !userProfile || !userProfile.roles || userProfile.roles.length <= 1) {
    return null; // Don't show switcher if loading, no profile, or only one role
  }
  
  const handleRoleChange = (role: UserRole) => {
    if (role !== activeRole) {
      setActiveRole(role);
      // Redirect to the homepage to allow the app to re-evaluate the correct portal
      router.push('/homepage');
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-2">
            <UserSquare className="h-4 w-4 text-muted-foreground"/>
            <span className='hidden sm:inline'>{capitalize(activeRole || "Role")}</span>
            <ChevronDown className="h-4 w-4 opacity-50"/>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Switch Active Role</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {userProfile.roles.map((role) => (
          <DropdownMenuItem key={role} onClick={() => handleRoleChange(role)} className="cursor-pointer">
            <Check className={cn("mr-2 h-4 w-4", activeRole === role ? "opacity-100" : "opacity-0")} />
            <span>{capitalize(role)}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
