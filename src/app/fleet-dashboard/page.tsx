
// src/app/fleet-dashboard/page.tsx
"use client"; 

import React, { useState, useEffect } from "react"; // useEffect might still be used by chart or other components
// Removed: import { useRouter } from 'next/navigation'; // useRouter might still be used for Link components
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
  Map, // Added Map icon
  Search as SearchIcon,
  Loader2, 
} from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation'; 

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
  const router = useRouter(); 
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [driverSearchQuery, setDriverSearchQuery] = useState("");

  useEffect(() => {
    const currentUserString = localStorage.getItem('truckNetCurrentUser');
    if (!currentUserString) {
      toast({
        variant: "destructive",
        title: "Unauthorized Access",
        description: "Please log in to view the owner dashboard.",
        duration: 5000,
      });
      router.push('/login');
    } else {
      try {
        const currentUser = JSON.parse(currentUserString);
        if (currentUser.role !== 'owner' && currentUser.role !== 'admin') { // Allow admin too
           toast({
            variant: "destructive",
            title: "Access Denied",
            description: "You do not have permission to view this page.",
            duration: 5000,
          });
          router.push('/login');
        } else {
          setIsLoadingAuth(false);
        }
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Session Error",
          description: "Could not verify your session. Please log in again.",
          duration: 5000,
        });
        router.push('/login');
      }
    }
  }, [router, toast]);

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
      description: `Searching for driver: "${driverSearchQuery}"`,
    });
  };

  const handlePlaceholderClick = (featureName: string) => {
    toast({
      title: `${featureName}`,
      description: "This feature is coming soon!",
    });
  };

  if (isLoadingAuth) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Verifying access...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-primary">Owner Dashboard</h1>
      <p className="text-muted-foreground">
        Oversee your fleet operations, track financials, manage drivers and vehicles, and leverage AI for optimization.
      </p>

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
              <Button variant="outline" onClick={() => handlePlaceholderClick("View Reports")}>View Reports</Button>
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
                <Wrench className="h-6 w-6 text-accent" />
                Vehicle Management
              </CardTitle>
              <CardDescription>Oversee maintenance and vehicle details.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-2 text-sm text-muted-foreground">Track maintenance schedules, service history, and vehicle documentation.</p>
              <Button variant="outline" onClick={() => handlePlaceholderClick("Manage Vehicles")}>Manage Vehicles</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-6 w-6 text-accent" />
                Compliance & Documents
              </CardTitle>
              <CardDescription>Ensure all vehicles meet regulatory standards.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-2 text-sm text-muted-foreground">Track permit renewals, insurance, and other essential documents.</p>
              <Button variant="outline" onClick={() => handlePlaceholderClick("View Compliance")}>View Compliance</Button>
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
                <Map className="h-6 w-6 text-accent"/>
                Fleet Overview Map
              </CardTitle>
              <CardDescription>General operational area of your fleet (simulated).</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <iframe
                src="https://maps.google.com/maps?q=India&t=&z=5&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="450"
                style={{ border:0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="rounded-b-md"
                title="Fleet Overview Map"
                data-ai-hint="country map"
              ></iframe>
              <p className="text-sm text-muted-foreground mt-2 text-center p-6 pt-2">Map showing general fleet operational area (simulated: India).</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}


    