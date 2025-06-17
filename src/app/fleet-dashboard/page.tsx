
// src/app/fleet-dashboard/page.tsx
"use client"; 

import React, { useState } from "react"; 
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Truck,
  PieChart,
  DollarSign,
  Wrench,
  ListChecks,
  Sparkles,
  ExternalLink,
  FileText,
  Users,
  ShieldCheck,
  BarChart3,
  Warehouse,
  Map as MapIcon, 
  Search as SearchIcon,
  UserSearch,
  Briefcase,
} from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

import { Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";

const truckData = [
  { id: "TN-001", driver: "Ramesh Kumar", location: "Mumbai Port", status: "On Route", eta: "2h 30m", statusVariant: "default" as "default" | "secondary" | "destructive" | "outline" | null | undefined},
  { id: "TN-002", driver: "Suresh Singh", location: "Delhi Warehouse", status: "Idle", eta: "-", statusVariant: "secondary" as "default" | "secondary" | "destructive" | "outline" | null | undefined},
  { id: "TN-003", driver: "Amit Patel", location: "NH48, Near Jaipur", status: "On Route", eta: "4h 15m", statusVariant: "default" as "default" | "secondary" | "destructive" | "outline" | null | undefined},
  { id: "TN-004", driver: "Vijay Sharma", location: "Pune Service Center", status: "Maintenance", eta: "N/A", statusVariant: "destructive" as "default" | "secondary" | "destructive" | "outline" | null | undefined},
  { id: "TN-005", driver: "Anil Yadav", location: "Bangalore Hub", status: "On Route", eta: "1h 5m", statusVariant: "default" as "default" | "secondary" | "destructive" | "outline" | null | undefined},
];

const totalFleetSize = 50;
const trucksOnRoad = 35;
const maintenanceFleetSize = 5;
const availableTrucks = totalFleetSize - trucksOnRoad - maintenanceFleetSize;

const utilizationPercentage = Math.round((trucksOnRoad / totalFleetSize) * 100);
const maintenancePercentage = Math.round((maintenanceFleetSize / totalFleetSize) * 100);
const availablePercentage = Math.round((availableTrucks / totalFleetSize) * 100);

const kpiChartData = [
  { month: "April", revenue: 1050000, costs: 700000, profit: 350000 },
  { month: "May", revenue: 1120000, costs: 750000, profit: 370000 },
  { month: "June", revenue: 1250000, costs: 800000, profit: 450000 },
  { month: "July", revenue: 1180000, costs: 780000, profit: 400000 },
];

const chartConfig = {
  revenue: {
    label: "Revenue (₹)",
    color: "hsl(var(--chart-1))",
  },
  costs: {
    label: "Costs (₹)",
    color: "hsl(var(--chart-2))",
  },
  profit: {
    label: "Profit (₹)",
    color: "hsl(var(--chart-3))",
  },
} satisfies ChartConfig;


export default function FleetDashboardPage() {
  const { toast } = useToast();
  const [driverSearchQuery, setDriverSearchQuery] = useState("");

  const handleSearchDriver = () => {
    if (!driverSearchQuery.trim()) {
      toast({
        variant: "destructive",
        title: "Search Error",
        description: "Please enter a driver name or ID.",
      });
      return;
    }
    toast({
      title: "Driver Search",
      description: `Searching for driver: "${driverSearchQuery}" (Prototype: No actual search)`,
    });
  };

  const activeTruckForMap = truckData.find(truck => truck.status === "On Route");
  const mapQueryLocation = activeTruckForMap ? activeTruckForMap.location : "New Delhi, India";
  const mapDescriptionText = activeTruckForMap
    ? `Simulated live location of truck ${activeTruckForMap.id} at ${activeTruckForMap.location}.`
    : "Simulated live location of an active truck (Default: New Delhi).";

  return (
    <div className="space-y-8">
       <Card className="bg-card border-none shadow-none p-0">
        <CardHeader className="p-0">
          <CardTitle className="text-3xl font-bold text-primary flex items-center gap-2">
             <Briefcase className="h-8 w-8"/> Owner Dashboard
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground mt-1">
            Oversee fleet operations, track financials, manage drivers & vehicles, and leverage AI.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Trucks</CardTitle>
            <Truck className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalFleetSize}</div>
            <p className="text-xs text-muted-foreground">Owned and operated vehicles</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">On Road</CardTitle>
            <PieChart className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{trucksOnRoad}</div>
            <p className="text-xs text-muted-foreground">{utilizationPercentage}% of fleet active</p>
            <Progress value={utilizationPercentage} className="mt-2 h-2" />
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Trucks</CardTitle>
            <Warehouse className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{availableTrucks}</div>
            <p className="text-xs text-muted-foreground">{availablePercentage}% of fleet idle/ready</p>
            <Progress value={availablePercentage} className="mt-2 h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
            <Wrench className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{maintenanceFleetSize}</div>
            <p className="text-xs text-muted-foreground">{maintenancePercentage}% of fleet under service</p>
            <Progress value={maintenancePercentage} className="mt-2 h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">₹12,50,000</div>
            <p className="text-xs text-muted-foreground">Current month estimate</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6 mt-8">
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ListChecks className="h-6 w-6 text-accent" />
              Live Truck Status
            </CardTitle>
            <CardDescription>Overview of current truck activities and locations.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Truck ID</TableHead>
                  <TableHead>Driver</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">ETA</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {truckData.map((truck) => (
                  <TableRow key={truck.id}>
                    <TableCell className="font-medium">{truck.id}</TableCell>
                    <TableCell>{truck.driver}</TableCell>
                    <TableCell>{truck.location}</TableCell>
                    <TableCell>
                      <Badge variant={truck.statusVariant} className="capitalize">
                        {truck.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{truck.eta}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-6 w-6 text-accent" />
                Financial Reports
              </CardTitle>
              <CardDescription>Access earnings, expenses, and profitability.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-2 text-sm text-muted-foreground">Generate and download detailed financial statements.</p>
              <Link href="/fleet-dashboard/financial-reports" passHref>
                <Button variant="outline" className="w-full sm:w-auto">View Reports</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-6 w-6 text-accent" />
                Driver Management
              </CardTitle>
              <CardDescription>Find specific drivers by name or ID, or manage all driver profiles.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2 mb-4">
                <Input
                  type="text"
                  placeholder="Search driver by name or ID..."
                  className="bg-input border-border focus:ring-primary flex-grow"
                  value={driverSearchQuery}
                  onChange={(e) => setDriverSearchQuery(e.target.value)}
                />
                <Button variant="default" onClick={handleSearchDriver}>
                  <SearchIcon className="h-4 w-4 mr-2 sm:hidden md:inline-block" />
                  Search
                </Button>
              </div>
              <p className="mb-2 text-sm text-muted-foreground">Onboard new drivers, track certifications, and view overall performance.</p>
              <Link href="/fleet-dashboard/drivers" passHref>
                <Button variant="outline" className="w-full sm:w-auto">Manage All Drivers</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserSearch className="h-6 w-6 text-accent" />
                Find New Drivers
              </CardTitle>
              <CardDescription>Browse and recruit new drivers for your fleet.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-2 text-sm text-muted-foreground">Discover qualified driver candidates to expand your team.</p>
              <Link href="/fleet-dashboard/find-drivers" passHref>
                <Button variant="outline" className="w-full sm:w-auto">Browse Candidates</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="h-6 w-6 text-accent" />
                Vehicle Management
              </CardTitle>
              <CardDescription>Oversee maintenance and vehicle details.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-2 text-sm text-muted-foreground">Track maintenance schedules, service history, and vehicle documentation.</p>
              <Link href="/fleet-dashboard/vehicles" passHref>
                <Button variant="outline" className="w-full sm:w-auto">Manage Vehicles</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-6 w-6 text-accent" />
                Compliance &amp; Documents
              </CardTitle>
              <CardDescription>Ensure all vehicles meet regulatory standards.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-2 text-sm text-muted-foreground">Track permit renewals, insurance, and other essential documents.</p>
               <Link href="/fleet-dashboard/compliance" passHref>
                <Button variant="outline" className="w-full sm:w-auto">View Compliance</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-accent"/>
                    AI Assistant
                </CardTitle>
                <CardDescription>Leverage AI for route optimization, support, and more.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="mb-2 text-sm text-muted-foreground">Get intelligent suggestions for your fleet operations.</p>
                <Link href="/" passHref>
                    <Button className="w-full sm:w-auto">
                        Open AI Assistant
                        <ExternalLink className="ml-2 h-4 w-4" />
                    </Button>
                </Link>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-accent"/>
                Business Analytics Overview
              </CardTitle>
              <CardDescription>Key performance indicators for your business.</CardDescription>
            </CardHeader>
            <CardContent className="pr-0">
              <ChartContainer config={chartConfig} className="aspect-auto h-[350px] w-full">
                <RechartsBarChart accessibilityLayer data={kpiChartData} margin={{ top: 20, right: 20, bottom: 5, left: 5 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => value.slice(0, 3)}
                  />
                  <YAxis
                    tickFormatter={(value) => `₹${value/100000}L`}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dashed" />}
                  />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="costs" fill="var(--color-costs)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="profit" fill="var(--color-profit)" radius={[4, 4, 0, 0]} />
                </RechartsBarChart>
              </ChartContainer>
              <p className="text-sm text-muted-foreground mt-2 text-center p-6 pt-2">Monthly revenue, costs, and profit trends (Sample Data).</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapIcon className="h-6 w-6 text-accent"/>
                Live Truck Tracking (Simulated)
              </CardTitle>
              <CardDescription>Real-time map view of an active truck's location.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <iframe
                src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQueryLocation)}&t=&z=12&ie=UTF8&iwloc=&output=embed`}
                width="100%"
                height="450"
                style={{ border:0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="rounded-b-md"
                title="Live Truck Tracking Map"
                data-ai-hint="street map" 
              ></iframe>
              <p className="text-sm text-muted-foreground mt-2 text-center p-6 pt-2">{mapDescriptionText}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
    
