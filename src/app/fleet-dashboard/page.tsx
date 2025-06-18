
// src/app/fleet-dashboard/page.tsx
"use client"; 

import React, { useState, useEffect, useCallback } from "react"; 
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
  Bell,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth, type UserRole } from "@/contexts/AuthContext";
import { Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { db as firestoreDb, isFirebaseEffectivelyEnabled } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy, limit, Timestamp, where, getDocs } from 'firebase/firestore';
import type { Vehicle } from './vehicles/page'; // Assuming Vehicle type is exported

interface LiveTruckData extends Vehicle {
  eta?: string; // Add ETA if available from your data source
  statusVariant: "default" | "secondary" | "destructive" | "outline" | null | undefined;
}

interface FleetAlert {
  id: string;
  message: string;
  type: 'info' | 'warning' | 'critical';
  timestamp: Timestamp;
  vehicleId?: string;
  driverId?: string;
}

const kpiChartData = [
  { month: "April", revenue: 1050000, costs: 700000, profit: 350000 },
  { month: "May", revenue: 1120000, costs: 750000, profit: 370000 },
  { month: "June", revenue: 1250000, costs: 800000, profit: 450000 },
  { month: "July", revenue: 1180000, costs: 780000, profit: 400000 },
];

const chartConfig = {
  revenue: { label: "Revenue (₹)", color: "hsl(var(--chart-1))", },
  costs: { label: "Costs (₹)", color: "hsl(var(--chart-2))", },
  profit: { label: "Profit (₹)", color: "hsl(var(--chart-3))", },
} satisfies ChartConfig;


export default function FleetDashboardPage() {
  const { toast } = useToast();
  const { t } = useTranslation();
  const { currentUser, userProfile, loading: authLoading } = useAuth();
  const [driverSearchQuery, setDriverSearchQuery] = useState("");
  
  const [liveTrucks, setLiveTrucks] = useState<LiveTruckData[]>([]);
  const [fleetStats, setFleetStats] = useState({
    totalFleetSize: 0,
    trucksOnRoad: 0,
    maintenanceFleetSize: 0,
    availableTrucks: 0,
    utilizationPercentage: 0,
    maintenancePercentage: 0,
    availablePercentage: 0,
  });
  const [alerts, setAlerts] = useState<FleetAlert[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const fetchFleetData = useCallback(async () => {
    if (!isFirebaseEffectivelyEnabled || !firestoreDb) {
      toast({ variant: "destructive", title: "Service Unavailable", description: "Cannot fetch fleet data."});
      setIsLoadingData(false);
      return;
    }
    setIsLoadingData(true);
    const vehiclesCollection = collection(firestoreDb, 'vehicles');
    const q = query(vehiclesCollection, orderBy("createdAt", "desc"));

    const unsubscribeVehicles = onSnapshot(q, (querySnapshot) => {
      const fetchedVehicles: LiveTruckData[] = [];
      let onRoad = 0;
      let inMaintenance = 0;
      
      querySnapshot.forEach((doc) => {
        const data = doc.data() as Vehicle;
        if (data.status === 'Active') onRoad++;
        if (data.status === 'Maintenance') inMaintenance++;
        
        let statusVariant: LiveTruckData["statusVariant"] = "secondary";
        if (data.status === "Active") statusVariant = "default";
        else if (data.status === "Maintenance") statusVariant = "destructive";
        
        fetchedVehicles.push({ 
            ...data, 
            id: doc.id, 
            eta: data.status === "Active" ? "Calculating..." : "N/A", // Placeholder ETA
            statusVariant 
        });
      });
      
      setLiveTrucks(fetchedVehicles.slice(0, 5)); // Display top 5 in table

      const total = fetchedVehicles.length;
      const available = total - onRoad - inMaintenance;
      setFleetStats({
        totalFleetSize: total,
        trucksOnRoad: onRoad,
        maintenanceFleetSize: inMaintenance,
        availableTrucks: available > 0 ? available : 0,
        utilizationPercentage: total > 0 ? Math.round((onRoad / total) * 100) : 0,
        maintenancePercentage: total > 0 ? Math.round((inMaintenance / total) * 100) : 0,
        availablePercentage: total > 0 ? Math.round((Math.max(0, available) / total) * 100) : 0,
      });
      setIsLoadingData(false);
    }, (error) => {
      console.error("Error fetching live vehicle data:", error);
      toast({ variant: "destructive", title: "Data Error", description: "Could not load live vehicle data." });
      setIsLoadingData(false);
    });

    // Fetch Alerts (example: recent 5 alerts)
    const alertsCollection = collection(firestoreDb, 'alerts');
    const alertsQuery = query(alertsCollection, orderBy("timestamp", "desc"), limit(5));
    const unsubscribeAlerts = onSnapshot(alertsQuery, (querySnapshot) => {
        const fetchedAlerts: FleetAlert[] = [];
        querySnapshot.forEach((doc) => {
            fetchedAlerts.push({ id: doc.id, ...doc.data() } as FleetAlert);
        });
        setAlerts(fetchedAlerts);
    }, (error) => {
        console.error("Error fetching alerts:", error);
        // Optional: toast for alert fetching error
    });


    return () => {
        unsubscribeVehicles();
        unsubscribeAlerts();
    };
  }, [toast]);

  useEffect(() => {
    if(isFirebaseEffectivelyEnabled && firestoreDb) {
      const unsubscribe = fetchFleetData();
      return () => {
        unsubscribe.then(fn => fn && fn()).catch(e => console.error("Error unsubscribing fleet data", e));
      }
    } else {
        setIsLoadingData(false);
    }
  }, [fetchFleetData]);


  const handleSearchDriver = async () => {
    if (!driverSearchQuery.trim()) {
      toast({ variant: "destructive", title: "Search Error", description: "Please enter a driver name or ID." });
      return;
    }
    if (!isFirebaseEffectivelyEnabled || !firestoreDb) {
      toast({ variant: "destructive", title: "Service Unavailable", description: "Cannot search drivers."});
      return;
    }
    // This is a placeholder search. A real implementation would query Firestore.
    // For now, it just shows a toast.
    toast({
      title: "Driver Search",
      description: `Searching for driver: "${driverSearchQuery}" (Prototype: Query Firestore for '${driverSearchQuery}')`,
    });
    // Example query (replace with actual search logic if needed for pilot):
    // const driversRef = collection(firestoreDb, "drivers");
    // const q = query(driversRef, where("name", "==", driverSearchQuery));
    // const querySnapshot = await getDocs(q);
    // if (!querySnapshot.empty) {
    //   querySnapshot.forEach((doc) => console.log("Found driver:", doc.data()));
    // } else {
    //   console.log("No driver found with that name.");
    // }
  };
  
  const activeTruckForMap = liveTrucks.find(truck => truck.status === "Active" && truck.currentLat && truck.currentLng);
  const mapQueryLocation = activeTruckForMap ? `${activeTruckForMap.currentLat},${activeTruckForMap.currentLng}` : "New Delhi, India";
  const mapDescriptionText = activeTruckForMap
    ? `Simulated live location of truck ${activeTruckForMap.vehiclePlate} near given coordinates.`
    : "Simulated live location of an active truck (Default: New Delhi). Data updates from Firestore.";


  if (authLoading || isLoadingData) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loading')}...</p>
      </div>
    );
  }

  if (!currentUser || !userProfile || (userProfile.role !== 'admin' && userProfile.role !== 'operator')) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <p className="text-muted-foreground">Access Denied. You do not have permission to view this dashboard.</p>
         <Button asChild variant="link" className="mt-4">
            <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
       <Card className="bg-card border-none shadow-none p-0">
        <CardHeader className="p-0">
          <CardTitle className="text-3xl font-bold text-primary flex items-center gap-2">
             <Briefcase className="h-8 w-8"/> {t('fleetDashboard.pageTitle')}
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground mt-1">
            {t('fleetDashboard.pageDescription')}
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('fleetDashboard.totalTrucks')}</CardTitle>
            <Truck className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{fleetStats.totalFleetSize}</div>
            <p className="text-xs text-muted-foreground">{t('fleetDashboard.totalTrucksDesc')}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('fleetDashboard.onRoad')}</CardTitle>
            <PieChart className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{fleetStats.trucksOnRoad}</div>
            <p className="text-xs text-muted-foreground">{t('fleetDashboard.onRoadDesc', { utilizationPercentage: fleetStats.utilizationPercentage.toString() })}</p>
            <Progress value={fleetStats.utilizationPercentage} className="mt-2 h-2" />
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('fleetDashboard.availableTrucks')}</CardTitle>
            <Warehouse className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{fleetStats.availableTrucks}</div>
            <p className="text-xs text-muted-foreground">{t('fleetDashboard.availableTrucksDesc', { availablePercentage: fleetStats.availablePercentage.toString() })}</p>
            <Progress value={fleetStats.availablePercentage} className="mt-2 h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('fleetDashboard.maintenance')}</CardTitle>
            <Wrench className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{fleetStats.maintenanceFleetSize}</div>
            <p className="text-xs text-muted-foreground">{t('fleetDashboard.maintenanceDesc', { maintenancePercentage: fleetStats.maintenancePercentage.toString() })}</p>
            <Progress value={fleetStats.maintenancePercentage} className="mt-2 h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('fleetDashboard.monthlyRevenue')}</CardTitle>
            <DollarSign className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">₹{kpiChartData[kpiChartData.length - 1].revenue.toLocaleString('en-IN')}</div>
            <p className="text-xs text-muted-foreground">{t('fleetDashboard.monthlyRevenueDesc')}</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Alerts Section */}
      {alerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-6 w-6 text-destructive" />
              Recent Alerts
            </CardTitle>
            <CardDescription>Important notifications for your fleet.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {alerts.map(alert => (
                <li key={alert.id} className={`p-3 rounded-md border ${alert.type === 'critical' ? 'border-destructive bg-destructive/10' : alert.type === 'warning' ? 'border-yellow-400 bg-yellow-50' : 'border-blue-400 bg-blue-50'}`}>
                  <p className={`font-semibold ${alert.type === 'critical' ? 'text-destructive' : alert.type === 'warning' ? 'text-yellow-700' : 'text-blue-700'}`}>
                    {alert.message}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(alert.timestamp.seconds * 1000).toLocaleString()}
                    {alert.vehicleId && ` - Vehicle: ${alert.vehicleId}`}
                  </p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}


      <div className="space-y-6 mt-8">
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ListChecks className="h-6 w-6 text-accent" />
              {t('fleetDashboard.liveTruckStatus')} (Top 5)
            </CardTitle>
            <CardDescription>{t('fleetDashboard.liveTruckStatusDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Truck ID</TableHead>
                  <TableHead>Driver</TableHead>
                  <TableHead>Location (Lat, Lng)</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">ETA</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {liveTrucks.map((truck) => (
                  <TableRow key={truck.id}>
                    <TableCell className="font-medium">{truck.vehiclePlate}</TableCell>
                    <TableCell>{truck.assignedDriverName}</TableCell>
                    <TableCell>{truck.currentLat?.toFixed(4)}, {truck.currentLng?.toFixed(4)}</TableCell>
                    <TableCell>
                      <Badge variant={truck.statusVariant} className="capitalize">
                        {truck.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{truck.eta}</TableCell>
                  </TableRow>
                ))}
                {liveTrucks.length === 0 && !isLoadingData && (
                    <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-4">No live truck data available.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-6 w-6 text-accent" />
                {t('fleetDashboard.financialReports')}
              </CardTitle>
              <CardDescription>{t('fleetDashboard.financialReportsDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-2 text-sm text-muted-foreground">Generate and download detailed financial statements.</p>
              <Link href="/fleet-dashboard/financial-reports" passHref>
                <Button variant="outline" className="w-full sm:w-auto">{t('fleetDashboard.viewReportsButton')}</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-6 w-6 text-accent" />
                {t('fleetDashboard.driverManagement')}
              </CardTitle>
              <CardDescription>{t('fleetDashboard.driverManagementDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2 mb-4">
                <Input
                  type="text"
                  placeholder={t('fleetDashboard.searchDriverPlaceholder')}
                  className="bg-input border-border focus:ring-primary flex-grow"
                  value={driverSearchQuery}
                  onChange={(e) => setDriverSearchQuery(e.target.value)}
                />
                <Button variant="default" onClick={handleSearchDriver}>
                  <SearchIcon className="h-4 w-4 mr-2 sm:hidden md:inline-block" />
                  {t('fleetDashboard.searchDriverButton')}
                </Button>
              </div>
              <p className="mb-2 text-sm text-muted-foreground">Onboard new drivers, track certifications, and view overall performance.</p>
              <Link href="/fleet-dashboard/drivers" passHref>
                <Button variant="outline" className="w-full sm:w-auto">{t('fleetDashboard.manageAllDriversButton')}</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserSearch className="h-6 w-6 text-accent" />
                {t('fleetDashboard.findNewDrivers')}
              </CardTitle>
              <CardDescription>{t('fleetDashboard.findNewDriversDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-2 text-sm text-muted-foreground">Discover qualified driver candidates to expand your team.</p>
              <Link href="/fleet-dashboard/find-drivers" passHref>
                <Button variant="outline" className="w-full sm:w-auto">{t('fleetDashboard.browseCandidatesButton')}</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-6 w-6 text-accent" /> 
                {t('fleetDashboard.vehicleManagement')}
              </CardTitle>
              <CardDescription>{t('fleetDashboard.vehicleManagementDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-2 text-sm text-muted-foreground">Track maintenance schedules, service history, and vehicle documentation.</p>
              <Link href="/fleet-dashboard/vehicles" passHref>
                <Button variant="outline" className="w-full sm:w-auto">{t('fleetDashboard.manageVehiclesButton')}</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-6 w-6 text-accent" />
                {t('fleetDashboard.complianceDocs')}
              </CardTitle>
              <CardDescription>{t('fleetDashboard.complianceDocsDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-2 text-sm text-muted-foreground">Track permit renewals, insurance, and other essential documents.</p>
               <Link href="/fleet-dashboard/compliance" passHref>
                <Button variant="outline" className="w-full sm:w-auto">{t('fleetDashboard.viewComplianceButton')}</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-accent"/>
                    {t('fleetDashboard.aiAssistant')}
                </CardTitle>
                <CardDescription>{t('fleetDashboard.aiAssistantDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="mb-2 text-sm text-muted-foreground">Get intelligent suggestions for your fleet operations.</p>
                <Link href="/" passHref>
                    <Button className="w-full sm:w-auto">
                        {t('fleetDashboard.openAIAssistantButton')}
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
                {t('fleetDashboard.businessAnalytics')}
              </CardTitle>
              <CardDescription>{t('fleetDashboard.businessAnalyticsDesc')}</CardDescription>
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
                {t('fleetDashboard.liveTruckTracking')}
              </CardTitle>
              <CardDescription>{t('fleetDashboard.liveTruckTrackingDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <iframe
                src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQueryLocation)}&t=&z=6&ie=UTF8&iwloc=&output=embed`}
                width="100%"
                height="450"
                style={{ border:0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="rounded-b-md"
                title="Live Truck Tracking Map"
                data-ai-hint="street map india" 
              ></iframe>
              <p className="text-sm text-muted-foreground mt-2 text-center p-6 pt-2">{mapDescriptionText}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
