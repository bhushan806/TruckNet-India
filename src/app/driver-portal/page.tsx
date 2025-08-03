// src/app/driver-portal/page.tsx
"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import dynamic from 'next/dynamic';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CheckSquare,
  BadgeIndianRupee,
  Award,
  MapPin,
  UserCircle,
  Truck,
  Power,
  Loader2,
  TrendingUp,
  Siren,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";

const RechartsBarChart = dynamic(() => import('recharts').then(mod => mod.BarChart), { ssr: false });
const Bar = dynamic(() => import('recharts').then(mod => mod.Bar), { ssr: false });
const CartesianGrid = dynamic(() => import('recharts').then(mod => mod.CartesianGrid), { ssr: false });
const XAxis = dynamic(() => import('recharts').then(mod => mod.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(mod => mod.YAxis), { ssr: false });

// Static sample data for charts and non-user-specific elements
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

const driverRoute = [
    { lat: 12.9716, lng: 77.5946, name: "Bengaluru" },
    { lat: 12.9829, lng: 77.7289, name: "Hoskote" },
    { lat: 13.3364, lng: 77.7233, name: "Chikkaballapur" },
];

const ChartSkeleton = () => <Skeleton className="h-[350px] w-full md:h-[450px]" />;

export default function DriverPortalPage() {
  const { toast } = useToast();
  const { userProfile, loading } = useAuth();
  const [currentLocationIndex, setCurrentLocationIndex] = useState(0);

  useEffect(() => {
      const interval = setInterval(() => {
          setCurrentLocationIndex(prevIndex => (prevIndex + 1) % driverRoute.length);
      }, 7000);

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

  // Fallback data for profile if it's somehow null for a logged-in user
  const driverName = userProfile?.displayName || "Driver";
  const dutyStatus = "On Duty"; // This could be fetched from a 'live status' collection in a real app

  return (
    <div className="space-y-8">
      <Card className="bg-card border-none shadow-none p-0">
        <CardHeader className="p-0">
          <CardTitle className="text-3xl font-bold text-primary flex items-center gap-2">
            <UserCircle className="h-8 w-8" /> Driver Portal
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground mt-1">
            Welcome, {driverName}! Manage trips, track earnings, and monitor performance.
          </CardDescription>
        </CardHeader>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2 text-accent">
            <UserCircle className="h-6 w-6" />
            My Profile
          </CardTitle>
          <CardDescription>Your current operational status.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Driver Name</p>
            <p className="text-lg font-semibold">{driverName}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground flex items-center gap-1">
               <Power className="h-4 w-4" /> Duty Status
            </p>
            <Badge variant={dutyStatus === "On Duty" ? "default" : "secondary"}>
              {dutyStatus}
            </Badge>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground flex items-center gap-1">
              <Truck className="h-4 w-4" /> Assigned Truck
            </p>
            <p className="text-lg font-semibold">TRK-007 (Sample)</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-6 w-6 text-accent" />
              My Trips
            </CardTitle>
            <CardDescription>View your assigned trips from the live database.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">Check the trips page for your latest assignments.</div>
            <Link href="/driver-portal/my-trips" passHref><Button variant="outline" size="sm" className="mt-3 w-full">View All Trips</Button></Link>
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
            <div className="text-muted-foreground text-sm">Review your payment history and upcoming settlements.</div>
             <Link href="/driver-portal/earnings" passHref><Button variant="outline" size="sm" className="mt-3 w-full">View Earnings Details</Button></Link>
          </CardContent>
        </Card>
        
        <Card className="bg-destructive/10 border-destructive/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <Siren className="h-6 w-6" />
              Roadside Assistance
            </CardTitle>
            <CardDescription className="text-destructive/80">Get emergency help on the road.</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="text-muted-foreground text-sm">Find nearby mechanics, fuel stations, and towing services.</div>
             <Link href="/driver-portal/assistance" passHref><Button variant="destructive" size="sm" className="mt-3 w-full">Get Help Now</Button></Link>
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
            <p className="text-3xl font-bold">88<span className="text-base font-normal text-muted-foreground">/100</span></p>
            <div className="flex items-center text-sm mt-1 text-primary">
              <TrendingUp className="h-4 w-4 mr-1 text-primary" />
              <span>Improving</span>
            </div>
             <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => toast({ title: "Safety Tip", description:"Remember to take a 15-minute break for every 4 hours of driving to combat fatigue."})}>View Safety Tips</Button>
          </CardContent>
        </Card>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Performance Analytics (Sample)</CardTitle>
             <CardDescription>Your key driving metrics over the past few months.</CardDescription>
          </CardHeader>
          <CardContent className="pr-0 pt-4">
            <Suspense fallback={<ChartSkeleton />}>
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
            </Suspense>
            <p className="text-sm text-muted-foreground mt-2 text-center p-6 pt-2 pb-4">
              Monthly breakdown of your on-time delivery, fuel efficiency, and safety score.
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
