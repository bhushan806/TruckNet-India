
// src/app/driver-portal/page.tsx
'use client'; 

import React, { useState, useEffect, useCallback } from "react"; 
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  CheckSquare, 
  DollarSign, 
  Shield, 
  TrendingUp, 
  MapPin, 
  UserCircle, 
  BadgeIndianRupee, 
  Award, 
  Truck, 
  ClipboardList, 
  Power,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast"; 
import Link from "next/link"; 
import { useAuth, type UserProfile } from "@/contexts/AuthContext"; // Assuming UserProfile is exported
import { db as firestoreDb, isFirebaseEffectivelyEnabled } from '@/lib/firebase';
import { doc, getDoc, onSnapshot, DocumentData } from 'firebase/firestore';
import type { Vehicle } from '../fleet-dashboard/vehicles/page'; // Reusing Vehicle type
import type { Trip } from './my-trips/page'; // Reusing Trip type

import { Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis } from "recharts"; 
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";

// Static data can be a fallback or for UI structure
const staticDriverData = {
  name: "Driver",
  licenceId: "Loading...",
  dutyStatus: "Off Duty" as "On Duty" | "Off Duty", 
  assignedTruckId: "Loading...",
  yearsOfExperience: 0,
  nextTrip: "Loading...",
  nextTripStartTime: "Loading...",
  monthlyEarnings: "₹0",
  lastPayment: "N/A",
  safetyScore: 0,
  safetyScoreTrend: "Steady" as "Improving" | "Steady" | "Declining",
  currentLocationQuery: "Loading location...", 
};

const performanceChartData = [
  { month: "April", onTimeDelivery: 95, fuelEfficiency: 4.5, safetyScore: 92 },
  { month: "May", onTimeDelivery: 97, fuelEfficiency: 4.7, safetyScore: 94 },
  { month: "June", onTimeDelivery: 92, fuelEfficiency: 4.3, safetyScore: 90 },
  { month: "July", onTimeDelivery: 96, fuelEfficiency: 4.6, safetyScore: 93 },
]; // This can be made dynamic later

const performanceChartConfig = {
  onTimeDelivery: { label: "On-Time %", color: "hsl(var(--chart-1))" },
  fuelEfficiency: { label: "Fuel (km/L)", color: "hsl(var(--chart-3))" },
  safetyScore: { label: "Safety Score", color: "hsl(var(--chart-4))" },
} satisfies ChartConfig;

export default function DriverPortalPage() {
  const { toast } = useToast();
  const { currentUser, userProfile, loading: authLoading } = useAuth();
  const [driverData, setDriverData] = useState<typeof staticDriverData>(staticDriverData);
  const [assignedTruckLocation, setAssignedTruckLocation] = useState<string>("India");
  const [isLoadingPageData, setIsLoadingPageData] = useState(true);

  // Fetch more detailed driver data if userProfile contains a driverId or related info
  const fetchDriverDetails = useCallback(async (profile: UserProfile) => {
    if (!isFirebaseEffectivelyEnabled || !firestoreDb || !profile.uid) {
        setDriverData(prev => ({...prev, name: profile.displayName || profile.email || "Driver"}));
        setIsLoadingPageData(false);
        return;
    }
    // Assuming driver specific data is in 'drivers' collection, keyed by user UID
    // Or, userProfile itself might have a 'driverInfoId' field pointing to a doc in 'drivers'
    // For simplicity, let's assume a 'drivers' collection keyed by UID.
    const driverDocRef = doc(firestoreDb, "drivers", profile.uid);
    try {
        const docSnap = await getDoc(driverDocRef);
        if (docSnap.exists()) {
            const specificDriverData = docSnap.data();
            setDriverData(prev => ({
                ...prev,
                name: specificDriverData.name || profile.displayName || profile.email,
                licenceId: specificDriverData.licenceId || "N/A",
                assignedTruckId: specificDriverData.assignedTruck || "N/A",
                // Other fields like experience, safetyScore could come from here
            }));

            if (specificDriverData.assignedTruck) {
                 // Listen to assigned truck's location
                const truckDocRef = doc(firestoreDb, "vehicles", specificDriverData.assignedTruck);
                const unsubscribeTruck = onSnapshot(truckDocRef, (truckSnap) => {
                    if (truckSnap.exists()) {
                        const truck = truckSnap.data() as Vehicle;
                        if (truck.currentLat && truck.currentLng) {
                           setAssignedTruckLocation(`${truck.currentLat},${truck.currentLng}`);
                        } else {
                           setAssignedTruckLocation(truck.model || "Unknown Location"); // Fallback
                        }
                    } else {
                        setAssignedTruckLocation("Truck not found");
                    }
                });
                return unsubscribeTruck; // Return unsubscribe for cleanup
            }
        } else {
             setDriverData(prev => ({...prev, name: profile.displayName || profile.email || "Driver", licenceId: "N/A", assignedTruckId: "N/A"}));
        }
    } catch (error) {
        console.error("Error fetching driver details: ", error);
        toast({variant: "destructive", title: "Data Error", description: "Could not load driver details."});
    } finally {
        setIsLoadingPageData(false);
    }
    return () => {}; // Default empty unsubscribe
  }, [toast]);


  useEffect(() => {
    let unsubscribeFromTruck: (() => void) | undefined;
    if (!authLoading && currentUser && userProfile) {
        if (userProfile.role === 'driver') {
            fetchDriverDetails(userProfile).then(unsub => unsubscribeFromTruck = unsub);
        } else {
             setIsLoadingPageData(false); // Not a driver
        }
    } else if (!authLoading) {
        setIsLoadingPageData(false); // Not logged in
    }
    return () => {
        if (unsubscribeFromTruck) unsubscribeFromTruck();
    };
  }, [authLoading, currentUser, userProfile, fetchDriverDetails]);


  if (authLoading || isLoadingPageData) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading Driver Portal...</p>
      </div>
    );
  }

  if (!currentUser || userProfile?.role !== 'driver') {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <p className="text-muted-foreground">Access Denied. This portal is for drivers only.</p>
         <Button asChild variant="link" className="mt-4">
            <Link href="/login">Login as Driver</Link>
        </Button>
      </div>
    );
  }


  return (
    <div className="space-y-8">
      <Card className="bg-card border-none shadow-none p-0">
        <CardHeader className="p-0">
          <CardTitle className="text-3xl font-bold text-primary flex items-center gap-2">
            <UserCircle className="h-8 w-8" /> Driver Portal
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground mt-1">
            Welcome, {driverData.name}! Manage trips, track earnings, and monitor performance.
          </CardDescription>
        </CardHeader>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2 text-accent">
            <UserCircle className="h-6 w-6" />
            My Profile
          </CardTitle>
          <CardDescription>Your personal and professional information.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Full Name</p>
            <p className="text-lg font-semibold">{driverData.name}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground flex items-center gap-1">
              <ClipboardList className="h-4 w-4" /> Licence ID
            </p>
            <p className="text-lg font-semibold">{driverData.licenceId}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground flex items-center gap-1">
               <Power className="h-4 w-4" /> Duty Status
            </p>
            <Badge variant={driverData.dutyStatus === "On Duty" ? "default" : "secondary"}>
              {driverData.dutyStatus}
            </Badge>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground flex items-center gap-1">
              <Truck className="h-4 w-4" /> Assigned Truck
            </p>
            <p className="text-lg font-semibold">{driverData.assignedTruckId}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Years of Experience</p>
            <p className="text-lg font-semibold">{driverData.yearsOfExperience} Years</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-6 w-6 text-accent" />
              My Trips
            </CardTitle>
            <CardDescription>View upcoming and completed trips.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">Next: {driverData.nextTrip}</p>
            <p className="text-sm text-muted-foreground">Starts: {driverData.nextTripStartTime}</p>
            <Link href="/driver-portal/my-trips" passHref>
              <Button variant="outline" size="sm" className="mt-3 w-full">View All Trips</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BadgeIndianRupee className="h-6 w-6 text-accent" />
              Earnings Tracker
            </CardTitle>
            <CardDescription>Monitor your earnings and payments.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">This Month: {driverData.monthlyEarnings}</p>
            <p className="text-sm text-muted-foreground">Last Payment: {driverData.lastPayment}</p>
             <Link href="/driver-portal/earnings" passHref>
              <Button variant="outline" size="sm" className="mt-3 w-full">View Earnings Details</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-6 w-6 text-accent" />
              Safety Score
            </CardTitle>
            <CardDescription>Your current driver safety rating.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{driverData.safetyScore}<span className="text-base font-normal text-muted-foreground">/100</span></p>
            <div className={`flex items-center text-sm mt-1 ${driverData.safetyScoreTrend === "Improving" ? "text-primary" : "text-muted-foreground"}`}>
              {driverData.safetyScoreTrend === "Improving" && <TrendingUp className="h-4 w-4 mr-1 text-primary" />}
              <span>{driverData.safetyScoreTrend}</span>
            </div>
             <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => toast({ title: "Safety Tips", description:"Access safety tips and training modules - Coming soon!"})}>View Safety Tips</Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Performance Analytics</CardTitle>
             <CardDescription>Your key driving metrics over the past few months.</CardDescription>
          </CardHeader>
          <CardContent className="pr-0 pt-4">
            <ChartContainer config={performanceChartConfig} className="h-[350px] w-full">
              <RechartsBarChart accessibilityLayer data={performanceChartData} margin={{ top: 5, right: 20, bottom: 20, left: 5 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={(value) => value.slice(0, 3)}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dashed" />}
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="onTimeDelivery" fill="var(--color-onTimeDelivery)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="fuelEfficiency" fill="var(--color-fuelEfficiency)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="safetyScore" fill="var(--color-safetyScore)" radius={[4, 4, 0, 0]} />
              </RechartsBarChart>
            </ChartContainer>
            <p className="text-sm text-muted-foreground mt-2 text-center p-6 pt-2 pb-4">
              Monthly breakdown of your on-time delivery, fuel efficiency, and safety score (Sample Data).
            </p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-6 w-6 text-accent" />
              My Current Location
            </CardTitle>
            <CardDescription>Real-time map view of your truck (simulated).</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <iframe
              src={`https://maps.google.com/maps?q=${encodeURIComponent(assignedTruckLocation)}&t=&z=12&ie=UTF8&iwloc=&output=embed`}
              width="100%"
              height="450"
              style={{ border:0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="rounded-b-md"
              title="Driver Current Location Map"
              data-ai-hint="street map"
            ></iframe>
            <p className="text-sm text-muted-foreground mt-2 text-center p-6 pt-2">Your current GPS location (from assigned truck: {driverData.assignedTruckId}).</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
