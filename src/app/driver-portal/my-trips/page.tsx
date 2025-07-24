
// src/app/driver-portal/my-trips/page.tsx
"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Eye, CalendarDays, Route, Package, Loader2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';


type TripStatus = "Completed" | "In Progress" | "Scheduled" | "Cancelled";

export interface Trip {
  id: string;
  tripRefId: string;
  origin: string;
  destination: string;
  startDate: string; // Ensure this is a plain string for serialization
  endDate: string;   // Ensure this is a plain string for serialization
  cargo: string;
  status: TripStatus;
  driverUid?: string; // Add driverUid for filtering
}

const fetchDriverTrips = async (driverUid: string): Promise<Trip[]> => {
    if (!db) throw new Error("Firestore is not initialized.");
    const tripsCollection = collection(db, 'trips');
    // Query trips where the driverUid matches the logged-in driver's UID
    const q = query(tripsCollection, where("driverUid", "==", driverUid));
    const tripSnapshot = await getDocs(q);
    const tripList = tripSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Trip));
    return tripList;
};

const getStatusBadgeVariant = (status: TripStatus) => {
  switch (status) {
    case "Completed": return "bg-green-100 text-green-700";
    case "In Progress": return "bg-blue-100 text-blue-700";
    case "Scheduled": return "bg-yellow-100 text-yellow-700";
    case "Cancelled": return "bg-red-100 text-red-700";
    default: return "bg-secondary text-secondary-foreground";
  }
};

const formatDate = (dateInput: string | undefined): string => {
    if (!dateInput) return 'N/A';
    try {
        return new Date(dateInput).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC',
        });
    } catch (e) {
        return 'Invalid Date';
    }
};

const TableSkeleton = () => (
    <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
    </div>
);

export default function MyTripsPage() {
  const { toast } = useToast();
  const { currentUser, loading: authLoading } = useAuth();

  const { data: trips, isLoading, isError, error } = useQuery<Trip[], Error>({
      queryKey: ['driverTrips', currentUser?.uid],
      queryFn: () => fetchDriverTrips(currentUser!.uid),
      enabled: !!currentUser, // Only fetch if a user is logged in
  });

  const handleViewDetails = (tripId?: string) => {
    if (!tripId) return;
    toast({
      title: "View Trip Details (Placeholder)",
      description: `Viewing details for trip ${tripId}.`,
    });
  };

  if (authLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading your trips...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <p className="text-muted-foreground">Access denied. Please login to view your trips.</p>
        <Button asChild variant="link" className="mt-4">
            <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/driver-portal">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Driver Portal
            </Link>
          </Button>
          <h1 className="text-3xl font-bold text-primary mt-4 flex items-center gap-2">
            <Route className="h-8 w-8" /> My Trips History
          </h1>
          <p className="text-muted-foreground">
            Review your past, current, and upcoming trip assignments from the live database.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All My Assigned Trips</CardTitle>
          <CardDescription>
            A live list of trips assigned to you. ({trips?.length || 0} trips found)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && <TableSkeleton />}
          {isError && (
             <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Error Loading Trips</AlertTitle>
                <AlertDescription>
                    {error.message || "Could not fetch your trips from the database."}
                </AlertDescription>
            </Alert>
          )}
          {!isLoading && !isError && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Trip Ref ID</TableHead>
                <TableHead>Origin</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead className="flex items-center gap-1"><CalendarDays className="h-4 w-4"/>Dates (Start - End)</TableHead>
                <TableHead className="flex items-center gap-1"><Package className="h-4 w-4"/>Cargo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trips && trips.map((trip) => (
                <TableRow key={trip.id}>
                  <TableCell className="font-medium">{trip.tripRefId}</TableCell>
                  <TableCell>{trip.origin}</TableCell>
                  <TableCell>{trip.destination}</TableCell>
                  <TableCell>{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</TableCell>
                  <TableCell>{trip.cargo}</TableCell>
                  <TableCell>
                     <Badge
                        variant="outline"
                        className={`px-2 py-1 text-xs font-semibold rounded-full border-0 ${getStatusBadgeVariant(trip.status)}`}
                      >
                      {trip.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleViewDetails(trip.id)} title="View Trip Details">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {(!trips || trips.length === 0) && (
                 <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                        You have no trips assigned to you yet.
                    </TableCell>
                 </TableRow>
              )}
            </TableBody>
          </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
