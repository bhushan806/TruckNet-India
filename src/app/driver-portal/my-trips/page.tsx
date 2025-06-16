// src/app/driver-portal/my-trips/page.tsx
"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Eye, CalendarDays, Route, Package } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

type TripStatus = "Completed" | "In Progress" | "Scheduled" | "Cancelled";

interface Trip {
  id: string;
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  cargo: string;
  status: TripStatus;
}

const sampleTrips: Trip[] = [
  { id: "TRIP001", origin: "Mumbai Port", destination: "Delhi Warehouse", startDate: "2024-07-15", endDate: "2024-07-18", cargo: "Electronics, 15 Tons", status: "Completed" },
  { id: "TRIP002", origin: "Chennai Factory", destination: "Kolkata Hub", startDate: "2024-07-20", endDate: "2024-07-23", cargo: "Textiles, 12 Tons", status: "Completed" },
  { id: "TRIP003", origin: "Pune Manufacturing", destination: "Bangalore Depot", startDate: "2024-07-25", endDate: "2024-07-27", cargo: "Auto Parts, 18 Tons", status: "In Progress" },
  { id: "TRIP004", origin: "Hyderabad SEZ", destination: "Ahmedabad Ind. Area", startDate: "2024-08-01", endDate: "2024-08-04", cargo: "Pharmaceuticals, 10 Tons", status: "Scheduled" },
  { id: "TRIP005", origin: "Visakhapatnam Port", destination: "Nagpur Logistics Park", startDate: "2024-06-10", endDate: "2024-06-12", cargo: "Steel Coils, 20 Tons", status: "Cancelled" },
];

const getStatusBadgeVariant = (status: TripStatus) => {
  switch (status) {
    case "Completed":
      return "bg-green-100 text-green-700";
    case "In Progress":
      return "bg-blue-100 text-blue-700";
    case "Scheduled":
      return "bg-yellow-100 text-yellow-700";
    case "Cancelled":
      return "bg-red-100 text-red-700";
    default:
      return "bg-secondary text-secondary-foreground";
  }
};

export default function MyTripsPage() {
  const { toast } = useToast();

  const handleViewDetails = (tripId: string) => {
    toast({
      title: "View Trip Details",
      description: `Viewing details for trip ${tripId} - Feature coming soon!`,
    });
  };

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
            A comprehensive list of all your assigned trips.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Trip ID</TableHead>
                <TableHead>Origin</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead className="flex items-center gap-1"><CalendarDays className="h-4 w-4"/>Dates (Start - End)</TableHead>
                <TableHead className="flex items-center gap-1"><Package className="h-4 w-4"/>Cargo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sampleTrips.map((trip) => (
                <TableRow key={trip.id}>
                  <TableCell className="font-medium">{trip.id}</TableCell>
                  <TableCell>{trip.origin}</TableCell>
                  <TableCell>{trip.destination}</TableCell>
                  <TableCell>{trip.startDate} - {trip.endDate}</TableCell>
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
              {sampleTrips.length === 0 && (
                 <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                        No trips found.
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
