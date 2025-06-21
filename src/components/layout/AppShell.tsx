
// src/components/layout/AppShell.tsx
"use client";

import React from 'react';
import { usePathname } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { Header } from '@/components/layout/Header';
import { SidebarNav } from '@/components/layout/SidebarNav';
import { FooterActions } from '@/components/layout/FooterActions'; // Import FooterActions

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const noShellRoutes = ['/login', '/signup', '/forgot-password', '/terms', '/privacy'];

  // The new homepage will also be a "no-shell" route to provide a full-screen experience
  if (noShellRoutes.includes(pathname) || pathname === '/homepage') {
    return <>{children}</>;
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <Sidebar variant="sidebar" collapsible="icon">
        <SidebarNav />
      </Sidebar>
      <SidebarInset>
        <Header />
        <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background text-foreground flex flex-col min-h-[calc(100vh-4rem)]"> {/* Ensure main takes up height */}
          <div className="flex-grow"> {/* Content grows to push footer down */}
            {children}
          </div>
          <FooterActions /> {/* Add FooterActions here */}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
