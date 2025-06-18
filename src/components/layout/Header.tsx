
// src/components/layout/Header.tsx
"use client";

import React from 'react';
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button, buttonVariants } from "@/components/ui/button";
import { LogIn, LogOut, Truck, Loader2, Globe } from "lucide-react"; 
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation';
import { useAuth } from "@/contexts/AuthContext"; 
import { useTranslation } from "@/hooks/useTranslation";

export function Header() {
  const { toast } = useToast();
  const router = useRouter();
  const { currentUser, logout, loading: authLoading, isAuthServiceAvailable } = useAuth(); 
  const { t, changeLanguage, language: currentLanguage, translationsLoading } = useTranslation();

  const handleLogout = async () => {
    if (!isAuthServiceAvailable) {
      toast({ variant: "destructive", title: "Logout Failed", description: "Authentication service is currently unavailable."});
      return;
    }
    try {
      await logout();
      toast({
        title: t('logout'), // Assuming you have a 'logout.successTitle' key
        description: "You have been successfully logged out.", // This could also be translated
      });
      router.push('/login'); 
    } catch (error) {
      console.error("Logout failed:", error);
      toast({
        variant: "destructive",
        title: "Logout Failed", // Translate this
        description: "Could not log you out. Please try again.", // Translate this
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
          {/* Language Switcher */}
          <div className="flex items-center gap-1 sm:gap-2">
            <Globe className="h-5 w-5 text-muted-foreground hidden sm:inline-block" />
            <span className="text-sm text-muted-foreground mr-1 hidden md:inline-block">{t('changeLanguage')}</span>
            <Button
                variant={currentLanguage === 'en' ? "default" : "outline"}
                size="sm"
                onClick={() => changeLanguage('en')}
                className="text-xs px-2 py-1 h-auto sm:px-3"
                disabled={translationsLoading}
            >
                {t('english')}
            </Button>
            <Button
                variant={currentLanguage === 'hi' ? "default" : "outline"}
                size="sm"
                onClick={() => changeLanguage('hi')}
                className="text-xs px-2 py-1 h-auto sm:px-3"
                disabled={translationsLoading}
            >
                {t('hindi')}
            </Button>
          </div>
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

    