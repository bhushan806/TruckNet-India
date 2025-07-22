// src/app/driver-portal/page.tsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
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
  Loader2,
  Briefcase,
  Wrench,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

import { Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";

// Static sample data for reverted state
const staticDriverData = {
  name: "Sample Driver",
  licenceId: "XYZ123456789",
  dutyStatus: "On Duty" as "On Duty" | "Off Duty",
  assignedTruckId: "TRK-007 (Sample)",
  yearsOfExperience: 5,
  nextTrip: "Mumbai to Delhi",
  nextTripStartTime: "Tomorrow, 8:00 AM",
  monthlyEarnings: "₹45,000 (Sample)",
  lastPayment: "₹20,000 on 15th July (Sample)",
  safetyScore: 88,
  safetyScoreTrend: "Improving" as "Improving" | "Steady" | "Declining",
};

const performanceChartData = [
  { month: "April", onTimeDelivery: 95, fuelEfficiency: 4.5, safetyScore: 92 },
  { month: "May", onTimeDelivery: 97, fuelEfficiency: 4.7, safetyScore: 94 },
  { month: "June", onTimeDelivery: 92, fuelEfficiency: 4.3, safetyScore: 90 },
  { month: "July", onTimeDelivery: 96, fuelEfficiency: 4.6, safetyScore: 93 },
];

const performanceChartConfig = {
  onTimeDelivery: { label: "On-Time %", color: "hsl(var(--chart-1))" },
  fuelEfficiency: { label: "Fuel (km/L)", color: "hsl(var(--chart-3))" },
  safetyScore: { label: "Safety Score", color: "hsl(var(--chart-4))" },
} satisfies ChartConfig;

// Simulated route for driver's GPS
const driverRoute = [
    { lat: 12.9716, lng: 77.5946, name: "Bengaluru" },
    { lat: 12.9829, lng: 77.7289, name: "Hoskote" },
    { lat: 13.3364, lng: 77.7233, name: "Chikkaballapur" },
    { lat: 13.9299, lng: 75.5681, name: "Shivamogga" },
    { lat: 12.9141, lng: 74.8560, name: "Mangaluru" },
];


export default function DriverPortalPage() {
  const { toast } = useToast();
  const [driverData] = useState(staticDriverData);
  const { currentUser, loading } = useAuth();
  const [currentLocationIndex, setCurrentLocationIndex] = useState(0);

  useEffect(() => {
      const interval = setInterval(() => {
          setCurrentLocationIndex(prevIndex => (prevIndex + 1) % driverRoute.length);
      }, 7000); // Update every 7 seconds for a different pace

      return () => clearInterval(interval);
  }, []);

  const assignedTruckLocation = driverRoute[currentLocationIndex];
  
  const mapSrc = useMemo(() => 
    `https://maps.google.com/maps?q=${assignedTruckLocation.lat},${assignedTruckLocation.lng}&t=&z=12&ie=UTF8&iwloc=&output=embed`,
    [assignedTruckLocation]
  );
  
  const mapDescription = `Your current GPS location (simulated: ${assignedTruckLocation.name}).`;

  if (loading) {
    return (
      <div className="flex h-full min-h-[calc(100vh-8rem)] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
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
            Welcome, {driverData.name}! Manage trips, track earnings, and monitor performance. (Sample Data)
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

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
             <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => toast({ title: "Safety Tip", description:"Remember to take a 15-minute break for every 4 hours of driving to combat fatigue."})}>View Safety Tips</Button>
          </CardContent>
        </Card>

        <Card className="border-primary bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Wrench className="h-6 w-6" />
              Roadside Assistance
            </CardTitle>
            <CardDescription>Access emergency help and find service stations.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Quick access to SOS alerts and a map of nearby garages in case of a breakdown.</p>
            <Link href="/driver-portal/assistance" passHref>
              <Button variant="default" size="sm" className="mt-3 w-full">Get Help</Button>
            </Link>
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
            <ChartContainer config={performanceChartConfig} className="h-[350px] w-full md:h-[450px]">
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
              key={mapSrc}
              src={mapSrc}
              width="100%"
              style={{ border:0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="rounded-b-md h-[350px] md:h-[450px]"
              title="Driver Current Location Map"
              data-ai-hint="street map"
            ></iframe>
            <p className="text-sm text-muted-foreground mt-2 text-center p-6 pt-2 pb-4">{mapDescription}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
