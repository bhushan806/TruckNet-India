
// src/components/layout/Header.tsx
"use client";

import React from 'react';
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button, buttonVariants } from "@/components/ui/button";
import { LogIn } from "lucide-react";
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Header() {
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
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 60 60"
              fill="currentColor"
              className="h-6 w-6 text-primary" // Adjusted size to h-6 w-6 as per original Truck icon
            >
              <path d="M10 10 H50 V20 H35 V50 H25 V20 H10 V10 Z" />
            </svg>
            <span className="sr-only">Toggle Sidebar</span>
          </button>
        </SidebarTrigger>
      </div>
      <div className="flex flex-1 items-center justify-between">
        <Link href="/homepage" className="flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 60 60"
            fill="currentColor"
            className="h-7 w-7 text-primary"
          >
            <path d="M10 10 H50 V20 H35 V50 H25 V20 H10 V10 Z" />
          </svg>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            TruckNet India
          </h1>
        </Link>

        <Button asChild variant="outline" size="sm">
          <Link href="/login">
            <LogIn className="mr-2 h-4 w-4" />
            Login
          </Link>
        </Button>
      </div>
    </header>
  );
}
