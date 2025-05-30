// src/components/layout/AppShell.tsx
"use client";

import React from 'react';
import { usePathname } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { Header } from '@/components/layout/Header';
import { SidebarNav } from '@/components/layout/SidebarNav';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // List of routes that should not have the main app shell (sidebar/header)
  const noShellRoutes = ['/login', '/signup', '/forgot-password', '/terms', '/privacy']; // Add other full-page routes here

  if (noShellRoutes.includes(pathname)) {
    return <>{children}</>;
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <Sidebar variant="sidebar" collapsible="icon">
        <SidebarNav />
      </Sidebar>
      <SidebarInset>
        <Header />
        <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background text-foreground">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
