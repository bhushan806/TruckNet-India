
// src/components/layout/Header.tsx
"use client";

import React from 'react';
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button, buttonVariants } from "@/components/ui/button";
import { LogIn, LogOut, Truck } from "lucide-react";
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation'; // Import useRouter

export function Header() {
  const { toast } = useToast();
  const router = useRouter(); // Initialize router

  const handleLogout = () => {
    localStorage.removeItem('truckNetCurrentUser'); 
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
    router.push('/login'); // Redirect to login page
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
            TruckNet India
          </h1>
        </Link>

        <div className="flex items-center gap-2">
          <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
            <LogIn className="mr-2 h-4 w-4" />
            Login
          </Link>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
