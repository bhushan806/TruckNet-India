
// src/app/fleet-dashboard/page.tsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  Users,
  Wrench,
  Activity,
  Bell,
  MapPin,
  FileText,
  UserCheck,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
  Loader2,
  Briefcase,
  Package,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";
import { useQuery } from "@tanstack/react-query";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";

type TruckStatus = "On Road" | "Idle" | "Maintenance";
interface LiveTruck {
  id: string;
  driver: string;
  origin: string;
  destination: string;
  status: TruckStatus;
  eta: string;
}

// Sample data for UI elements that are not user-specific (e.g., alerts)
const alertsData = [
  { id: 1, severity: "High" as const, message: "Truck TN-002: Harsh braking detected near Nagpur." },
  { id: 2, severity: "Medium" as const, message: "Vehicle TN-004: Maintenance due in 3 days." },
  { id: 3, severity: "Low" as const, message: "Driver Suresh P. approaching daily driving limit." },
];

const getStatusBadgeClass = (status: TruckStatus) => {
  switch (status) {
    case "On Road": return "bg-green-100 text-green-700";
    case "Idle": return "bg-yellow-100 text-yellow-700";
    case "Maintenance": return "bg-orange-100 text-orange-700";
    default: return "bg-gray-100 text-gray-700";
  }
};

const getAlertIcon = (severity: 'High' | 'Medium' | 'Low') => {
  switch (severity) {
    case 'High': return <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0" />;
    case 'Medium': return <AlertTriangle className="h-5 w-5 text-yellow-500 flex-shrink-0" />;
    case 'Low': return <Bell className="h-5 w-5 text-blue-500 flex-shrink-0" />;
  }
};

const fetchDashboardData = async (ownerUid: string) => {
    if (!db) throw new Error("Firestore is not enabled");
    const driversQuery = query(collection(db, 'drivers'), where("ownerUid", "==", ownerUid));
    const vehiclesQuery = query(collection(db, 'vehicles'), where("ownerUid", "==", ownerUid));
    
    const [driversSnapshot, vehiclesSnapshot] = await Promise.all([
        getDocs(driversQuery),
        getDocs(vehiclesQuery)
    ]);
    
    const vehicles = vehiclesSnapshot.docs.map(doc => doc.data());
    
    return {
        driverCount: driversSnapshot.size,
        vehicleCount: vehiclesSnapshot.size,
        onRoadCount: vehicles.filter(v => v.status === 'Active').length,
        idleCount: vehicles.filter(v => v.status === 'Idle').length,
        maintenanceCount: vehicles.filter(v => v.status === 'Maintenance').length,
    };
};

const fleetTrucks = [
    { id: "TN-001", route: [{ lat: 19.0760, lng: 72.8777 }, { lat: 28.6139, lng: 77.2090 }] },
    { id: "TN-002", route: [{ lat: 13.0827, lng: 80.2707 }, { lat: 22.5726, lng: 88.3639 }] },
];

export default function FleetDashboardPage() {
  const { t } = useTranslation();
  const { currentUser, loading } = useAuth();
  const { toast } = useToast();
  const [truckPositions, setTruckPositions] = useState(fleetTrucks.map(t => ({...t, currentPos: t.route[0]})));

  useEffect(() => {
    const interval = setInterval(() => {
        setTruckPositions(prev => prev.map(truck => {
            const isAtEnd = truck.currentPos.lat.toFixed(4) === truck.route[1].lat.toFixed(4);
            if (isAtEnd) return truck;
            const newLat = truck.currentPos.lat + (truck.route[1].lat - truck.route[0].lat) * 0.05;
            const newLng = truck.currentPos.lng + (truck.route[1].lng - truck.route[0].lng) * 0.05;
            return { ...truck, currentPos: { lat: newLat, lng: newLng } };
        }));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const { data: counts, isLoading: countsLoading } = useQuery({
      queryKey: ['dashboardCounts', currentUser?.uid],
      queryFn: () => fetchDashboardData(currentUser!.uid),
      enabled: !!currentUser,
  });

  const mapUrl = useMemo(() => {
    const mapMarkers = truckPositions.map(truck => `&markers=color:blue%7Clabel:${truck.id}%7C${truck.currentPos.lat},${truck.currentPos.lng}`).join('');
    return `https://maps.google.com/maps?q=India&t=&z=5&ie=UTF8&iwloc=&output=embed${mapMarkers}`;
  }, [truckPositions]);


  if (loading) {
    return ( <div className="flex h-full min-h-[calc(100vh-8rem)] items-center justify-center"> <Loader2 className="h-12 w-12 animate-spin text-primary" /> </div> );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div> <h1 className="text-3xl font-bold text-primary">{t('fleetDashboard.pageTitle')}</h1> <p className="text-muted-foreground">{t('fleetDashboard.pageDescription')}</p> </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <Dialog>
              <DialogTrigger asChild> <Button variant="outline" className="w-full sm:w-auto"><Bell className="mr-2 h-4 w-4" /> View Alerts</Button> </DialogTrigger>
              <DialogContent>
                <DialogHeader> <DialogTitle className="flex items-center gap-2"> <Bell className="h-6 w-6 text-primary" /> Recent Fleet Alerts </DialogTitle> <DialogDescription> A list of recent critical and warning events from your fleet. </DialogDescription> </DialogHeader>
                <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto">
                  {alertsData.map((alert) => ( <div key={alert.id} className="flex items-start gap-4 p-3 rounded-lg border bg-muted/50"> {getAlertIcon(alert.severity)} <div> <p className="font-semibold">{`Severity: ${alert.severity}`}</p> <p className="text-sm text-muted-foreground">{alert.message}</p> </div> </div> ))}
                </div>
                <DialogClose asChild> <Button type="button">Close</Button> </DialogClose>
              </DialogContent>
            </Dialog>
            <Button className="w-full sm:w-auto" onClick={() => toast({ title: "AI Insights", description: "This feature is coming soon!"})}><Sparkles className="mr-2 h-4 w-4" /> Get AI Insights</Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4">
        <Card> <CardHeader> <CardTitle className="text-sm font-medium flex items-center gap-2"><Truck className="text-accent"/> {t('fleetDashboard.totalTrucks')}</CardTitle> </CardHeader> <CardContent> {countsLoading ? <Loader2 className="h-6 w-6 animate-spin"/> : <div className="text-2xl font-bold">{counts?.vehicleCount ?? 0}</div>} <p className="text-xs text-muted-foreground">{t('fleetDashboard.totalTrucksDesc')}</p> </CardContent> </Card>
        <Card> <CardHeader> <CardTitle className="text-sm font-medium flex items-center gap-2"><Activity className="text-accent"/> {t('fleetDashboard.onRoad')}</CardTitle> </CardHeader> <CardContent> {countsLoading ? <Loader2 className="h-6 w-6 animate-spin"/> : <div className="text-2xl font-bold">{counts?.onRoadCount ?? 0}</div>} </CardContent> </Card>
        <Card> <CardHeader> <CardTitle className="text-sm font-medium flex items-center gap-2"><Truck className="text-accent"/> {t('fleetDashboard.availableTrucks')}</CardTitle> </CardHeader> <CardContent> {countsLoading ? <Loader2 className="h-6 w-6 animate-spin"/> : <div className="text-2xl font-bold">{counts?.idleCount ?? 0}</div>} </CardContent> </Card>
        <Card> <CardHeader> <CardTitle className="text-sm font-medium flex items-center gap-2"><Wrench className="text-accent"/> {t('fleetDashboard.maintenance')}</CardTitle> </CardHeader> <CardContent> {countsLoading ? <Loader2 className="h-6 w-6 animate-spin"/> : <div className="text-2xl font-bold">{counts?.maintenanceCount ?? 0}</div>} </CardContent> </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader> <CardTitle>Live Truck Tracking (Simulated)</CardTitle> <CardDescription>Real-time map view of your active trucks.</CardDescription> </CardHeader>
          <CardContent className="p-0"> <iframe key={mapUrl} src={mapUrl} width="100%" height="300" style={{ border: 0 }} allowFullScreen={true} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="rounded-b-lg" title="Live Truck Map" data-ai-hint="street map" ></iframe> </CardContent>
        </Card>
        <Card>
          <CardHeader> <CardTitle className="flex items-center gap-2"><Users className="text-accent"/>{t('fleetDashboard.driverManagement')}</CardTitle> <CardDescription>{t('fleetDashboard.driverManagementDesc')}</CardDescription> </CardHeader>
          <CardContent> {countsLoading ? <Loader2 className="h-8 w-8 animate-spin"/> : <p className="text-3xl font-bold">{counts?.driverCount ?? 0}</p>} <p className="text-xs text-muted-foreground mb-4">Total Drivers in Your Fleet</p> <Button variant="outline" className="w-full mt-3" asChild> <Link href="/fleet-dashboard/drivers">{t('fleetDashboard.manageAllDriversButton')}</Link> </Button> </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card> <CardHeader> <CardTitle className="flex items-center gap-2"><Truck className="text-accent"/>{t('fleetDashboard.vehicleManagement')}</CardTitle> <CardDescription>{t('fleetDashboard.vehicleManagementDesc')}</CardDescription> </CardHeader> <CardContent> <Button className="w-full" asChild><Link href="/fleet-dashboard/vehicles">{t('fleetDashboard.manageVehiclesButton')}</Link></Button> </CardContent> </Card>
        <Card> <CardHeader> <CardTitle className="flex items-center gap-2"><UserCheck className="text-accent"/>{t('fleetDashboard.findNewDrivers')}</CardTitle> <CardDescription>{t('fleetDashboard.findNewDriversDesc')}</CardDescription> </CardHeader> <CardContent> <Button className="w-full" asChild><Link href="/fleet-dashboard/find-drivers">{t('fleetDashboard.browseCandidatesButton')}</Link></Button> </CardContent> </Card>
        <Card> <CardHeader> <CardTitle className="flex items-center gap-2"><Package className="text-accent"/>Manage Loads</CardTitle> <CardDescription>Post and view available shipping jobs.</CardDescription> </CardHeader> <CardContent> <Button className="w-full" asChild><Link href="/fleet-dashboard/manage-loads">Manage Load Board</Link></Button> </CardContent> </Card>
        <Card> <CardHeader> <CardTitle className="flex items-center gap-2"><Briefcase className="text-accent"/>Find New Jobs</CardTitle> <CardDescription>Use AI to find loads for idle trucks.</CardDescription> </CardHeader> <CardContent> <Button className="w-full" asChild><Link href="/">{t('fleetDashboard.openAIAssistantButton')}</Link></Button> </CardContent> </Card>
        <Card> <CardHeader> <CardTitle className="flex items-center gap-2"><FileText className="text-accent"/>{t('fleetDashboard.financialReports')}</CardTitle> <CardDescription>{t('fleetDashboard.financialReportsDesc')}</CardDescription> </CardHeader> <CardContent> <Button className="w-full" asChild><Link href="/fleet-dashboard/financial-reports">{t('fleetDashboard.viewReportsButton')}</Link></Button> </CardContent> </Card>
        <Card> <CardHeader> <CardTitle className="flex items-center gap-2"><ShieldCheck className="text-accent"/>{t('fleetDashboard.complianceDocs')}</CardTitle> <CardDescription>{t('fleetDashboard.complianceDocsDesc')}</CardDescription> </CardHeader> <CardContent> <Button className="w-full" asChild><Link href="/fleet-dashboard/compliance">{t('fleetDashboard.viewComplianceButton')}</Link></Button> </CardContent> </Card>
    </div>
    </div>
  );
}
