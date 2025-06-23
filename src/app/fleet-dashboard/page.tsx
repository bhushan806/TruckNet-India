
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
  Bell, // Bell icon for alerts
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/contexts/AuthContext";
import { Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";

// Sample Data for MVP Revert
const sampleLiveTrucks = [
  { id: "TN-001", vehiclePlate: "MH01AB1234", assignedDriverName: "Ramesh Kumar", currentLat: 22.5726, currentLng: 88.3639, status: "Active", eta: "2h 15m", statusVariant: "default" as const },
  { id: "TN-002", vehiclePlate: "DL02CD5678", assignedDriverName: "Suresh Singh", currentLat: 28.7041, currentLng: 77.1025, status: "Idle", eta: "N/A", statusVariant: "secondary" as const },
  { id: "TN-003", vehiclePlate: "KA03EF9012", assignedDriverName: "Priya Sharma", currentLat: 12.9716, currentLng: 77.5946, status: "Maintenance", eta: "N/A", statusVariant: "destructive" as const },
];

const sampleFleetStats = {
  totalFleetSize: 25,
  trucksOnRoad: 15,
  maintenanceFleetSize: 3,
  availableTrucks: 7,
  utilizationPercentage: 60, // (15/25)*100
  maintenancePercentage: 12, // (3/25)*100
  availablePercentage: 28,   // (7/25)*100
};

const sampleAlerts = [
    { id: "ALERT001", message: "Vehicle TN-001: Harsh braking detected.", type: 'warning' as const, timestamp: new Date() },
    { id: "ALERT002", message: "Vehicle KA-03-GH-4321: Maintenance due in 3 days.", type: 'info' as const, timestamp: new Date(Date.now() - 3600000 * 2) },
    { id: "ALERT003", message: "Driver Ramesh: Approaching maximum driving hours.", type: 'critical' as const, timestamp: new Date(Date.now() - 3600000 * 5)},
];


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
  const { currentUser, loading: authLoading } = useAuth(); // userProfile not needed for simplified access check
  const [driverSearchQuery, setDriverSearchQuery] = useState("");

  // Using sample data for reverted state
  const liveTrucks = sampleLiveTrucks;
  const fleetStats = sampleFleetStats;
  const alerts = sampleAlerts;
  const isLoadingData = false; // No actual data fetching in reverted state

  // Rewriting the function using useCallback for stability and to change the logic as requested.
  const handleSearchDriver = useCallback(() => {
    if (!driverSearchQuery.trim()) {
      toast({ variant: "destructive", title: "Search Error", description: "Please enter a driver name or ID." });
      return;
    }
    toast({
      title: "Driver Search (Sample)",
      description: `Searching for driver: "${driverSearchQuery}" (This is a placeholder action).`,
    });
  }, [driverSearchQuery, toast]); // Dependencies for useCallback

  const activeTruckForMap = liveTrucks.find(truck => truck.status === "Active" && truck.currentLat && truck.currentLng);
  const mapQueryLocation = activeTruckForMap ? `${activeTruckForMap.currentLat},${activeTruckForMap.currentLng}` : "New Delhi, India";
  const mapDescriptionText = activeTruckForMap
    ? `Simulated live location of truck ${activeTruckForMap.vehiclePlate}.`
    : "Simulated live location of an active truck (Default: New Delhi).";


  if (authLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loading')}...</p>
      </div>
    );
  }

  if (!currentUser) { // Simplified access check for MVP
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <p className="text-muted-foreground">Access denied. Please login to view this dashboard.</p>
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
      
      {alerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-6 w-6 text-destructive" />
              Recent Alerts (Sample)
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
                    {alert.timestamp.toLocaleString()}
                    {(alert as any).vehicleId && ` - Vehicle: ${(alert as any).vehicleId}`}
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
              {t('fleetDashboard.liveTruckStatus')} (Sample)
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
              </Title>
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
