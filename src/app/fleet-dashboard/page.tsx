
// src/app/fleet-dashboard/page.tsx
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Truck,
  TrendingUp,
  CheckCircle2,
  Wrench,
  BadgeIndianRupee,
  Briefcase,
  User,
  ShieldAlert,
  Sparkles,
  BarChart3,
  Bell,
  MapPin,
  Loader2,
  Search,
  ArrowRight
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltipContent, ChartLegend, type ChartConfig } from "@/components/ui/chart";
import { useTranslation } from "@/hooks/useTranslation";


const summaryStats = {
  totalTrucks: { value: 50, descKey: "fleetDashboard.totalTrucksDesc" },
  onRoad: { value: 35, utilization: 70, descKey: "fleetDashboard.onRoadDesc" },
  available: { value: 10, available: 20, descKey: "fleetDashboard.availableTrucksDesc" },
  maintenance: { value: 5, maintenance: 10, descKey: "fleetDashboard.maintenanceDesc" },
  monthlyRevenue: { value: "₹42.5L", descKey: "fleetDashboard.monthlyRevenueDesc" },
};

type TruckStatus = "On Road" | "Delayed" | "Idle" | "Maintenance";
const getStatusBadgeVariant = (status: TruckStatus) => {
  switch (status) {
    case "On Road": return "bg-green-100 text-green-700";
    case "Delayed": return "bg-orange-100 text-orange-700";
    case "Maintenance": return "bg-yellow-100 text-yellow-700";
    case "Idle": return "bg-blue-100 text-blue-700";
    default: return "bg-secondary text-secondary-foreground";
  }
};

const sampleTrucks = [
  { id: "TN-001", driver: "Rajesh Kumar", origin: "Mumbai Port", destination: "Delhi Warehouse", status: "On Road" as TruckStatus, eta: "2h 15m" },
  { id: "TN-002", driver: "Suresh Patel", origin: "Chennai", destination: "Kolkata", status: "Delayed" as TruckStatus, eta: "5h 30m" },
  { id: "TN-003", driver: "Anil Sharma", origin: "Depot", destination: "Depot", status: "Idle" as TruckStatus, eta: "N/A" },
  { id: "TN-004", driver: "Vikram Singh", origin: "Workshop", destination: "Workshop", status: "Maintenance" as TruckStatus, eta: "N/A" },
  { id: "TN-005", driver: "Priya Sharma", origin: "Bangalore", destination: "Hyderabad", status: "On Road" as TruckStatus, eta: "1h 45m" },
];

const analyticsChartData = [
  { name: "Jan", OnTime: 92, Revenue: 120, Efficiency: 85 },
  { name: "Feb", OnTime: 95, Revenue: 130, Efficiency: 88 },
  { name: "Mar", OnTime: 94, Revenue: 150, Efficiency: 90 },
  { name: "Apr", OnTime: 96, Revenue: 140, Efficiency: 91 },
  { name: "May", OnTime: 97, Revenue: 160, Efficiency: 93 },
  { name: "Jun", OnTime: 98, Revenue: 175, Efficiency: 95 },
];
const analyticsChartConfig = {
  OnTime: { label: "On-Time %", color: "hsl(var(--chart-1))" },
  Revenue: { label: "Revenue (Lakh ₹)", color: "hsl(var(--chart-2))" },
  Efficiency: { label: "Efficiency Score", color: "hsl(var(--chart-4))" },
} satisfies ChartConfig;


type AlertLevel = "info" | "warning" | "critical";
const getAlertVariant = (level: AlertLevel) => {
    switch(level) {
        case "critical": return "destructive";
        case "warning": return "default";
        case "info": return "default";
    }
}
const getAlertIconColor = (level: AlertLevel) => {
    switch(level) {
        case "critical": return "text-white";
        case "warning": return "text-yellow-500";
        case "info": return "text-blue-500";
    }
};

const sampleAlerts = [
    { id: "A01", message: "Vehicle TN-002: Harsh braking detected near Pune.", time: "5m ago", level: "warning" as AlertLevel },
    { id: "A02", message: "Driver Suresh Patel: Approaching maximum driving hours.", time: "15m ago", level: "critical" as AlertLevel },
    { id: "A03", message: "Vehicle TN-001: Maintenance due in 500km.", time: "1h ago", level: "info" as AlertLevel },
];

export default function FleetDashboardPage() {
  const { currentUser, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [driverSearchQuery, setDriverSearchQuery] = useState("");
  const { t } = useTranslation();

  if (authLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loading')}</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <p className="text-muted-foreground">Access denied. Please login to view this dashboard.</p>
        <Button asChild variant="link" className="mt-4">
          <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  function handleSearchDriver() {
    if (!driverSearchQuery.trim()) {
      toast({ variant: "destructive", title: "Search Error", description: "Please enter a driver name or ID." });
      return;
    }
    toast({
      title: "Driver Search (Sample)",
      description: `Searching for: "${driverSearchQuery}". This is a placeholder action.`,
    });
  }

  return (
    <div className="space-y-8">
      <Card className="bg-card border-none shadow-none p-0">
        <CardHeader className="p-0">
          <CardTitle className="text-3xl font-bold text-primary flex items-center gap-2">
            <Briefcase className="h-8 w-8" /> {t('fleetDashboard.pageTitle')}
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground mt-1">
            {t('fleetDashboard.pageDescription')} (Sample Data)
          </CardDescription>
        </CardHeader>
      </Card>
      
      {/* Summary Stats */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
        <Card><CardHeader><CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><Truck className="h-5 w-5" />{t('fleetDashboard.totalTrucks')}</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{summaryStats.totalTrucks.value}</div><p className="text-xs text-muted-foreground">{t(summaryStats.totalTrucks.descKey)}</p></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><TrendingUp className="h-5 w-5" />{t('fleetDashboard.onRoad')}</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{summaryStats.onRoad.value}</div><p className="text-xs text-muted-foreground">{t(summaryStats.onRoad.descKey, { utilizationPercentage: summaryStats.onRoad.utilization })}</p></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><CheckCircle2 className="h-5 w-5" />{t('fleetDashboard.availableTrucks')}</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{summaryStats.available.value}</div><p className="text-xs text-muted-foreground">{t(summaryStats.available.descKey, { availablePercentage: summaryStats.available.available })}</p></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><Wrench className="h-5 w-5" />{t('fleetDashboard.maintenance')}</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{summaryStats.maintenance.value}</div><p className="text-xs text-muted-foreground">{t(summaryStats.maintenance.descKey, { maintenancePercentage: summaryStats.maintenance.maintenance })}</p></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><BadgeIndianRupee className="h-5 w-5" />{t('fleetDashboard.monthlyRevenue')}</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{summaryStats.monthlyRevenue.value}</div><p className="text-xs text-muted-foreground">{t(summaryStats.monthlyRevenue.descKey)}</p></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Truck Status */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>{t('fleetDashboard.liveTruckStatus')}</CardTitle><CardDescription>{t('fleetDashboard.liveTruckStatusDesc')}</CardDescription></CardHeader>
          <CardContent><Table><TableHeader><TableRow><TableHead>Truck ID</TableHead><TableHead>Driver</TableHead><TableHead>Origin</TableHead><TableHead>Destination</TableHead><TableHead>Status</TableHead><TableHead>ETA</TableHead></TableRow></TableHeader><TableBody>
            {sampleTrucks.map(truck => (<TableRow key={truck.id}><TableCell className="font-medium">{truck.id}</TableCell><TableCell>{truck.driver}</TableCell><TableCell>{truck.origin}</TableCell><TableCell>{truck.destination}</TableCell><TableCell><Badge variant="outline" className={`px-2 py-1 text-xs font-semibold rounded-full border-0 ${getStatusBadgeVariant(truck.status)}`}>{truck.status}</Badge></TableCell><TableCell>{truck.eta}</TableCell></TableRow>))}
          </TableBody></Table></CardContent>
        </Card>
        {/* Live Truck Tracking Map */}
        <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5 text-accent"/>{t('fleetDashboard.liveTruckTracking')}</CardTitle><CardDescription>{t('fleetDashboard.liveTruckTrackingDesc')}</CardDescription></CardHeader>
            <CardContent className="p-0"><iframe src="https://maps.google.com/maps?q=Mumbai%2C%20India&t=&z=11&ie=UTF8&iwloc=&output=embed" width="100%" height="300" style={{ border: 0 }} allowFullScreen={true} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="rounded-b-md" title="Live Truck Location Map" data-ai-hint="street map"></iframe></CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><User className="h-6 w-6 text-accent"/>{t('fleetDashboard.driverManagement')}</CardTitle><CardDescription>{t('fleetDashboard.driverManagementDesc')}</CardDescription></CardHeader><CardContent><div className="flex w-full items-center space-x-2"><Input type="search" placeholder={t('fleetDashboard.searchDriverPlaceholder')} value={driverSearchQuery} onChange={(e) => setDriverSearchQuery(e.target.value)} /><Button type="submit" size="icon" onClick={handleSearchDriver}><Search className="h-4 w-4" /></Button></div><Button asChild variant="outline" className="w-full mt-4"><Link href="/fleet-dashboard/drivers">{t('fleetDashboard.manageAllDriversButton')}</Link></Button></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><Truck className="h-6 w-6 text-accent"/>{t('fleetDashboard.vehicleManagement')}</CardTitle><CardDescription>{t('fleetDashboard.vehicleManagementDesc')}</CardDescription></CardHeader><CardContent><Button asChild variant="outline" className="w-full"><Link href="/fleet-dashboard/vehicles">{t('fleetDashboard.manageVehiclesButton')}</Link></Button></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><BadgeIndianRupee className="h-6 w-6 text-accent"/>{t('fleetDashboard.financialReports')}</CardTitle><CardDescription>{t('fleetDashboard.financialReportsDesc')}</CardDescription></CardHeader><CardContent><Button asChild variant="outline" className="w-full"><Link href="/fleet-dashboard/financial-reports">{t('fleetDashboard.viewReportsButton')}</Link></Button></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><Search className="h-6 w-6 text-accent"/>{t('fleetDashboard.findNewDrivers')}</CardTitle><CardDescription>{t('fleetDashboard.findNewDriversDesc')}</CardDescription></CardHeader><CardContent><Button asChild variant="outline" className="w-full"><Link href="/fleet-dashboard/find-drivers">{t('fleetDashboard.browseCandidatesButton')}</Link></Button></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><ShieldAlert className="h-6 w-6 text-accent"/>{t('fleetDashboard.complianceDocs')}</CardTitle><CardDescription>{t('fleetDashboard.complianceDocsDesc')}</CardDescription></CardHeader><CardContent><Button asChild variant="outline" className="w-full"><Link href="/fleet-dashboard/compliance">{t('fleetDashboard.viewComplianceButton')}</Link></Button></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><Sparkles className="h-6 w-6 text-accent"/>{t('fleetDashboard.aiAssistant')}</CardTitle><CardDescription>{t('fleetDashboard.aiAssistantDesc')}</CardDescription></CardHeader><CardContent><Button asChild variant="default" className="w-full"><Link href="/">{t('fleetDashboard.openAIAssistantButton')}<ArrowRight className="ml-2 h-4 w-4"/></Link></Button></CardContent></Card>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Business Analytics */}
        <Card className="lg:col-span-2">
            <CardHeader><CardTitle>{t('fleetDashboard.businessAnalytics')}</CardTitle><CardDescription>{t('fleetDashboard.businessAnalyticsDesc')}</CardDescription></CardHeader>
            <CardContent className="pr-0 pt-4"><ChartContainer config={analyticsChartConfig} className="h-[350px] w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={analyticsChartData} margin={{ top: 5, right: 20, bottom: 20, left: 5 }}><CartesianGrid vertical={false} /><XAxis dataKey="name" tickLine={false} tickMargin={10} axisLine={false} /><YAxis yAxisId="left" tickFormatter={(value) => `${value}`} tickLine={false} axisLine={false} tickMargin={10} /><YAxis yAxisId="right" orientation="right" tickFormatter={(value) => `₹${value}L`} tickLine={false} axisLine={false} tickMargin={10} /><Tooltip cursor={false} content={<ChartTooltipContent indicator="dashed"/>} /><Legend content={<ChartLegend />} /><Bar yAxisId="left" dataKey="OnTime" fill="var(--color-OnTime)" radius={[4, 4, 0, 0]} name="On-Time %" /><Bar yAxisId="right" dataKey="Revenue" fill="var(--color-Revenue)" radius={[4, 4, 0, 0]} name="Revenue (Lakh ₹)" /><Bar yAxisId="left" dataKey="Efficiency" fill="var(--color-Efficiency)" radius={[4, 4, 0, 0]} name="Efficiency" /></BarChart></ResponsiveContainer></ChartContainer></CardContent>
        </Card>
        {/* Alerts */}
        <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5 text-accent"/>Alerts</CardTitle><CardDescription>Recent notifications and alerts for your fleet.</CardDescription></CardHeader>
            <CardContent><ul className="space-y-4">
                {sampleAlerts.map(alert => (<li key={alert.id} className={`p-3 rounded-lg border-l-4 ${alert.level === "critical" ? "border-destructive bg-destructive/10" : alert.level === "warning" ? "border-yellow-500 bg-yellow-500/10" : "border-blue-500 bg-blue-500/10" }`}><p className="font-semibold text-sm">{alert.message}</p><p className="text-xs text-muted-foreground mt-1">{alert.time}</p></li>))}
            </ul></CardContent>
        </Card>
      </div>
    </div>
  );
}
