
// src/app/driver-portal/my-trips/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Eye, CalendarDays, Route, Package, Loader2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from '@/contexts/AuthContext';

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
}

const sampleTrips: Trip[] = [
  { id: "TRIP001", tripRefId: "MUM-DEL-001", origin: "Mumbai Port", destination: "Delhi Warehouse", startDate: "2024-07-10", endDate: "2024-07-12", cargo: "Electronics, 15 Tons", status: "Completed" },
  { id: "TRIP002", tripRefId: "CHE-KOL-002", origin: "Chennai Factory", destination: "Kolkata Hub", startDate: "2024-07-15", endDate: "2024-07-18", cargo: "Textiles, 12 Tons", status: "In Progress" },
  { id: "TRIP003", tripRefId: "BLR-HYD-003", origin: "Bangalore Depot", destination: "Hyderabad SEZ", startDate: "2024-07-20", endDate: "2024-07-21", cargo: "Auto Parts, 18 Tons", status: "Scheduled" },
  { id: "TRIP004", tripRefId: "PUN-AMD-004", origin: "Pune Manufacturing", destination: "Ahmedabad Ind. Area", startDate: "2024-06-05", endDate: "2024-06-07", cargo: "Pharmaceuticals, 10 Tons", status: "Cancelled" },
];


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
        // Assuming dateInput is a string like 'YYYY-MM-DD'
        return new Date(dateInput).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC', // Assume UTC to avoid timezone issues with string-only dates
        });
    } catch (e) {
        return 'Invalid Date';
    }
};


export default function MyTripsPage() {
  const { toast } = useToast();
  const { currentUser, loading: authLoading } = useAuth(); // userProfile not needed for this simplified access
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching trips for the logged-in driver (using sample data)
    if (!authLoading && currentUser) {
      // In a real MVP, you might filter sampleTrips if driverId was part of sample data
      // For now, just show all sample trips for any logged-in driver
      setTrips(sampleTrips);
      setIsLoading(false);
    } else if (!authLoading && !currentUser) {
      setIsLoading(false); // Not logged in
    }
  }, [authLoading, currentUser]);

  const handleViewDetails = (tripId?: string) => {
    if (!tripId) return;
    toast({
      title: "View Trip Details (Sample)",
      description: `Viewing details for trip ${tripId} - This is a placeholder.`,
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

  if (!currentUser) { // Simplified check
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
            <Route className="h-8 w-8" /> My Trips History (Sample)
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
            A list of sample trips. ({trips.length} trips)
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
                        No sample trips found.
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
