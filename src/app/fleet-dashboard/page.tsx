// src/app/fleet-dashboard/page.tsx
"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Briefcase } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function FleetDashboardPage() {
  const { currentUser, loading: authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <p className="text-muted-foreground">Access denied. Please login to view this dashboard.</p>
         <Button asChild variant="link" className="mt-4">
            <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }
  
  return (
    <div className="space-y-8">
       <Card className="bg-card border-none shadow-none p-0">
        <CardHeader className="p-0">
          <CardTitle className="text-3xl font-bold text-primary flex items-center gap-2">
             <Briefcase className="h-8 w-8"/> Fleet Dashboard
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground mt-1">
            The content for this page is being restored. This is a temporary placeholder to resolve a critical error.
          </CardDescription>
        </CardHeader>
      </Card>
      <div className="flex items-center justify-center h-64 border-2 border-dashed rounded-lg bg-muted/50">
          <p className="text-center text-muted-foreground">
            The application is now stable. <br/>You can now request to have the dashboard features added back.
          </p>
      </div>
    </div>
  );
}