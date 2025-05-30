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
  Navigation,
  CheckCircle2,
  Wrench,
  ListChecks,
  Route as RouteIcon, // Renamed to avoid conflict with Next/Link's Route
  MapPin,
  ExternalLink
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const truckData = [
  { id: "TN-001", driver: "Ramesh Kumar", location: "Mumbai Port", status: "On Route", eta: "2h 30m", statusVariant: "default" as "default" | "secondary" | "destructive" | "outline" | null | undefined},
  { id: "TN-002", driver: "Suresh Singh", location: "Delhi Warehouse", status: "Idle", eta: "-", statusVariant: "secondary" as "default" | "secondary" | "destructive" | "outline" | null | undefined},
  { id: "TN-003", driver: "Amit Patel", location: "NH48, Near Jaipur", status: "On Route", eta: "4h 15m", statusVariant: "default" as "default" | "secondary" | "destructive" | "outline" | null | undefined},
  { id: "TN-004", driver: "Vijay Sharma", location: "Pune Service Center", status: "Maintenance", eta: "N/A", statusVariant: "destructive" as "default" | "secondary" | "destructive" | "outline" | null | undefined},
  { id: "TN-005", driver: "Anil Yadav", location: "Bangalore Hub", status: "On Route", eta: "1h 5m", statusVariant: "default" as "default" | "secondary" | "destructive" | "outline" | null | undefined},
];

const totalTrucks = 50;
const trucksOnRoad = 35;
const availableTrucks = 10;
const maintenanceTrucks = 5;


export default function TruckDashboardPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-primary">Truck Dashboard</h1>
      <p className="text-muted-foreground">
        Real-time tracking, vehicle status, and performance metrics for your entire fleet.
      </p>
      
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Trucks</CardTitle>
            <Truck className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalTrucks}</div>
            <p className="text-xs text-muted-foreground">Total fleet capacity</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trucks on Road</CardTitle>
            <Navigation className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{trucksOnRoad}</div>
            <p className="text-xs text-muted-foreground">{((trucksOnRoad/totalTrucks)*100).toFixed(0)}% of fleet active</p>
            <Progress value={(trucksOnRoad/totalTrucks)*100} className="mt-2 h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Trucks</CardTitle>
            <CheckCircle2 className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{availableTrucks}</div>
            <p className="text-xs text-muted-foreground">Ready for deployment</p>
            <Progress value={(availableTrucks/totalTrucks)*100} className="mt-2 h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Maintenance Trucks</CardTitle>
            <Wrench className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{maintenanceTrucks}</div>
            <p className="text-xs text-muted-foreground">Currently under service</p>
            <Progress value={(maintenanceTrucks/totalTrucks)*100} className="mt-2 h-2" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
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

          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <RouteIcon className="h-6 w-6 text-accent"/>
                    AI Route Optimization
                </CardTitle>
                <CardDescription>Leverage AI to find the most efficient routes, saving time and fuel for your fleet.</CardDescription>
            </CardHeader>
            <CardContent>
                <Link href="/" passHref>
                    <Button className="w-full sm:w-auto">
                        Optimize Route
                        <ExternalLink className="ml-2 h-4 w-4" />
                    </Button>
                </Link>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-6 w-6 text-accent" />
                Live Truck Locations
              </CardTitle>
              <CardDescription>Real-time map view of your entire fleet.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="aspect-video w-full bg-muted rounded-md flex items-center justify-center">
                <Image 
                  src="https://placehold.co/800x450.png" 
                  alt="Live Map Placeholder" 
                  width={800} 
                  height={450}
                  data-ai-hint="world map"
                  className="object-cover rounded-md w-full h-full" 
                />
              </div>
              <p className="text-sm text-muted-foreground mt-2 text-center">Interactive map displaying real-time truck locations.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
