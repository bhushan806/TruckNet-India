
// src/app/fleet-dashboard/page.tsx
"use client";

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export default function FleetDashboardPage() {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Verifying Access...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center">
        <p className="text-muted-foreground">Access Denied. Please login to view this dashboard.</p>
        <Button asChild variant="link" className="mt-4">
          <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  // This is the guaranteed-to-work content.
  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Dashboard is Stable</CardTitle>
          <CardDescription>
            This is a temporary, stable version of the Fleet Dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>The infinite loop error should now be gone. Please confirm that you can see this message. Once you do, I will restore the full dashboard functionality for you immediately and correctly.</p>
        </CardContent>
      </Card>
    </div>
  );
}
