
// src/components/layout/Header.tsx
"use client";

import React from 'react';
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button, buttonVariants } from "@/components/ui/button";
import { LogIn, LogOut, Truck, Loader2 } from "lucide-react";
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation';
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "@/hooks/useTranslation";
import { RoleSwitcher } from './RoleSwitcher';

export function Header() {
  const { toast } = useToast();
  const router = useRouter();
  const { currentUser, logout, loading: authLoading, isAuthServiceAvailable } = useAuth();
  const { t, translationsLoading } = useTranslation();

  const handleLogout = async () => {
    if (!isAuthServiceAvailable) {
      toast({ variant: "destructive", title: "Logout Failed", description: "Authentication service is currently unavailable."});
      return;
    }
    try {
      await logout();
      toast({
        title: t('logout'),
        description: "You have been successfully logged out.",
      });
      router.push('/login');
    } catch (error) {
      console.error("Logout failed:", error);
      toast({
        variant: "destructive",
        title: "Logout Failed",
        description: "Could not log you out. Please try again.",
      });
    }
  };

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-2 md:hidden">
        <SidebarTrigger asChild>
          <button
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon" }),
              "md:hidden"
            )}
            aria-label="Toggle Sidebar"
          >
            <Truck className="h-6 w-6 text-primary" />
            <span className="sr-only">Toggle Sidebar</span>
          </button>
        </SidebarTrigger>
      </div>
      <div className="flex flex-1 items-center justify-between">
        <Link href="/homepage" className="flex items-center gap-2">
          <Truck className="h-7 w-7 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            {t('truckNetIndia')}
          </h1>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4">
          <RoleSwitcher/>
          {/* Auth Buttons */}
          {authLoading && isAuthServiceAvailable ? (
            <Button variant="outline" size="sm" disabled>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t('loading')}
            </Button>
          ) : currentUser && isAuthServiceAvailable ? (
            <>
              <span className="text-sm text-muted-foreground hidden lg:inline">
                {currentUser.email}
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                {t('logout')}
              </Button>
            </>
          ) : (
            <Button
              asChild={isAuthServiceAvailable}
              variant="outline"
              size="sm"
              disabled={!isAuthServiceAvailable}
              className={cn(!isAuthServiceAvailable && "cursor-not-allowed opacity-70")}
            >
              {isAuthServiceAvailable ? (
                <Link href="/login">
                  <LogIn className="mr-2 h-4 w-4" />
                  {t('login')}
                </Link>
              ) : (
                <span>
                  <LogIn className="mr-2 h-4 w-4" />
                  {t('login')} (Offline)
                </span>
              )}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
