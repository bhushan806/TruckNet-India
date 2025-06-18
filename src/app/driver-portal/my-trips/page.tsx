
// src/app/driver-portal/my-trips/page.tsx
"use client";

import React, { useEffect, useState, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Eye, CalendarDays, Route, Package, Loader2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from '@/contexts/AuthContext';
import { db as firestoreDb, isFirebaseEffectivelyEnabled } from '@/lib/firebase';
import { collection, getDocs, query, where, orderBy, Timestamp } from 'firebase/firestore';

type TripStatus = "Completed" | "In Progress" | "Scheduled" | "Cancelled";

export interface Trip {
  id?: string;
  tripRefId: string; // User-friendly trip reference
  origin: string;
  destination: string;
  startDate: string; // Store as ISO string or Firestore Timestamp
  endDate: string;   // Store as ISO string or Firestore Timestamp
  cargo: string;
  status: TripStatus;
  driverId?: string; // UID of the driver
  vehicleId?: string;
  notes?: string;
  createdAt?: Timestamp;
}

const getStatusBadgeVariant = (status: TripStatus) => {
  switch (status) {
    case "Completed": return "bg-green-100 text-green-700";
    case "In Progress": return "bg-blue-100 text-blue-700";
    case "Scheduled": return "bg-yellow-100 text-yellow-700";
    case "Cancelled": return "bg-red-100 text-red-700";
    default: return "bg-secondary text-secondary-foreground";
  }
};

const formatDate = (dateInput: string | Timestamp | undefined): string => {
    if (!dateInput) return 'N/A';
    if (typeof dateInput === 'string') {
        return new Date(dateInput).toLocaleDateString();
    }
    if (dateInput instanceof Timestamp) {
        return dateInput.toDate().toLocaleDateString();
    }
    return 'Invalid Date';
};


export default function MyTripsPage() {
  const { toast } = useToast();
  const { currentUser, userProfile, loading: authLoading } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTrips = useCallback(async (driverUid: string) => {
    if (!isFirebaseEffectivelyEnabled || !firestoreDb) {
      toast({ variant: "destructive", title: "Service Unavailable", description: "Cannot fetch trips."});
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const tripsCollection = collection(firestoreDb, 'trips');
      // Assuming driver's user UID is stored as 'driverId' in the trips collection
      const q = query(tripsCollection, where("driverId", "==", driverUid), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const fetchedTrips: Trip[] = [];
      querySnapshot.forEach((doc) => {
        fetchedTrips.push({ id: doc.id, ...doc.data() } as Trip);
      });
      setTrips(fetchedTrips);
    } catch (error) {
      console.error("Error fetching trips:", error);
      toast({ variant: "destructive", title: "Fetch Error", description: "Could not fetch your trips." });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (!authLoading && currentUser && userProfile?.role === 'driver') {
      fetchTrips(currentUser.uid);
    } else if (!authLoading && (!currentUser || userProfile?.role !== 'driver')) {
      setIsLoading(false); // Not a driver or not logged in
    }
  }, [authLoading, currentUser, userProfile, fetchTrips]);

  const handleViewDetails = (tripId?: string) => {
    if (!tripId) return;
    toast({
      title: "View Trip Details",
      description: `Viewing details for trip ${tripId} - Feature coming soon!`,
    });
  };
  
  if (authLoading || isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading your trips...</p>
      </div>
    );
  }

  if (!currentUser || userProfile?.role !== 'driver') {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <p className="text-muted-foreground">Access denied. This portal is for drivers only.</p>
        <Button asChild variant="link" className="mt-4">
            <Link href="/login">Login as Driver</Link>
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
            Review your past, current, and upcoming trip assignments.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Trips</CardTitle>
          <CardDescription>
            A comprehensive list of all your assigned trips. ({trips.length} trips)
          </CardDescription>
        </CardHeader>
        <CardContent>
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
              {trips.map((trip) => (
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
              {trips.length === 0 && !isLoading && (
                 <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                        No trips found assigned to you.
                    </TableCell>
                 </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
