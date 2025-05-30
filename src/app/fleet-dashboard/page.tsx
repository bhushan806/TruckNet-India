// src/app/fleet-dashboard/page.tsx
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  Map, // Added Map icon for the new map card
} from "lucide-react";
import Link from "next/link";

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

export default function FleetDashboardPage() {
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
              <Button variant="outline">View Reports</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-6 w-6 text-accent" />
                Driver Management
              </CardTitle>
              <CardDescription>Manage driver profiles and performance.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-2 text-sm text-muted-foreground">Onboard new drivers, track certifications, and view performance.</p>
              <Button variant="outline">Manage Drivers</Button>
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
              <Button variant="outline">Manage Vehicles</Button>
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
              <Button variant="outline">View Compliance</Button>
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
            <CardContent>
              <div className="aspect-video w-full bg-muted rounded-md flex items-center justify-center">
                <p className="text-lg text-foreground">Business KPI Chart (Placeholder)</p>
              </div>
              <p className="text-sm text-muted-foreground mt-2 text-center">Profitability trends, cost analysis, and fleet efficiency metrics (Placeholder)</p>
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
                height="450" // Adjust height as needed, same as analytics chart
                style={{ border:0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="rounded-b-md"
              ></iframe>
              <p className="text-sm text-muted-foreground mt-2 text-center p-6 pt-2">Map showing general fleet operational area (simulated: India).</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
