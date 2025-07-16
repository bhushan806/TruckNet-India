// src/app/fleet-dashboard/page.tsx
"use client";

import React from "react";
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
  CircleDollarSign,
  Users,
  Wrench,
  Activity,
  Bell,
  BarChart3,
  MapPin,
  FileText,
  UserCheck,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
  Loader2,
  Lock,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";
import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip as ShadChartTooltip,
  ChartTooltipContent as ShadChartTooltipContent,
  ChartLegend as ShadChartLegend,
  ChartLegendContent as ShadChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { useQuery } from "@tanstack/react-query";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

// --- Static Data and Helpers (defined outside the component) ---

type TruckStatus = "On Road" | "Idle" | "Maintenance";
interface LiveTruck {
  id: string;
  driver: string;
  origin: string;
  destination: string;
  status: TruckStatus;
  eta: string;
}

const liveTrucks: LiveTruck[] = [
  { id: "TN-001", driver: "Rajesh K.", origin: "Mumbai", destination: "Delhi", status: "On Road", eta: "18h 24m" },
  { id: "TN-002", driver: "Suresh P.", origin: "Chennai", destination: "Kolkata", status: "On Road", eta: "22h 10m" },
  { id: "TN-003", driver: "Anil S.", origin: "Bangalore", destination: "Hyderabad", status: "Idle", eta: "N/A" },
  { id: "TN-004", driver: "Vikram R.", origin: "Pune", destination: "Ahmedabad", status: "Maintenance", eta: "N/A" },
];

const alertsData = [
  { id: 1, severity: "High" as const, message: "Truck TN-002: Harsh braking detected near Nagpur." },
  { id: 2, severity: "Medium" as const, message: "Vehicle TN-004: Maintenance due in 3 days." },
  { id: 3, severity: "Low" as const, message: "Driver Suresh P. approaching daily driving limit." },
];

const businessAnalyticsChartData = [
  { month: "Jan", revenue: 4000, expenses: 2400 },
  { month: "Feb", revenue: 3000, expenses: 1398 },
  { month: "Mar", revenue: 5000, expenses: 9800 },
  { month: "Apr", revenue: 2780, expenses: 3908 },
  { month: "May", revenue: 1890, expenses: 4800 },
  { month: "Jun", revenue: 2390, expenses: 3800 },
];

const businessAnalyticsChartConfig = {
  revenue: { label: "Revenue", color: "hsl(var(--chart-1))" },
  expenses: { label: "Expenses", color: "hsl(var(--chart-2))" },
} satisfies ChartConfig;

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
    case 'High':
      return <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0" />;
    case 'Medium':
      return <AlertTriangle className="h-5 w-5 text-yellow-500 flex-shrink-0" />;
    case 'Low':
      return <Bell className="h-5 w-5 text-blue-500 flex-shrink-0" />;
  }
};

const fetchDashboardCounts = async () => {
    if (!db) throw new Error("Firestore is not enabled");
    const driversSnapshot = await getDocs(collection(db, 'drivers'));
    const vehiclesSnapshot = await getDocs(collection(db, 'vehicles'));
    return {
        driverCount: driversSnapshot.size,
        vehicleCount: vehiclesSnapshot.size,
    };
};

// --- Main Component ---

export default function FleetDashboardPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { currentUser, userProfile, activeRole, loading } = useAuth();
  const { toast } = useToast();

  const { data: counts, isLoading: countsLoading } = useQuery({
      queryKey: ['dashboardCounts'],
      queryFn: fetchDashboardCounts,
  });

  const driverCount = counts?.driverCount ?? 0;
  const vehicleCount = counts?.vehicleCount ?? 0;

  // --- Access Control ---
  React.useEffect(() => {
    if (!loading && (!currentUser || !['admin', 'operator'].includes(activeRole || ''))) {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "You do not have permission to view the Fleet Dashboard.",
      });
      router.replace('/homepage');
    }
  }, [currentUser, activeRole, loading, router, toast]);

  if (loading || !currentUser || !['admin', 'operator'].includes(activeRole || '')) {
    return (
      <div className="flex h-full min-h-[calc(100vh-8rem)] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
            <h1 className="text-3xl font-bold text-primary">{t('fleetDashboard.pageTitle')}</h1>
            <p className="text-muted-foreground">{t('fleetDashboard.pageDescription')}</p>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <Button variant="outline" className="w-full sm:w-auto"><Bell className="mr-2 h-4 w-4" /> View Alerts</Button>
            <Button className="w-full sm:w-auto"><Sparkles className="mr-2 h-4 w-4" /> Get AI Insights</Button>
        </div>
      </div>
      
      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2"><Truck className="text-accent"/> {t('fleetDashboard.totalTrucks')}</CardTitle>
          </CardHeader>
          <CardContent>
            {countsLoading ? <Loader2 className="h-6 w-6 animate-spin"/> : <div className="text-2xl font-bold">{vehicleCount}</div>}
            <p className="text-xs text-muted-foreground">{t('fleetDashboard.totalTrucksDesc')}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2"><Activity className="text-accent"/> {t('fleetDashboard.onRoad')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">35</div>
            <p className="text-xs text-muted-foreground">{t('fleetDashboard.onRoadDesc', { utilizationPercentage: 70 })}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2"><Truck className="text-accent"/> {t('fleetDashboard.availableTrucks')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">10</div>
            <p className="text-xs text-muted-foreground">{t('fleetDashboard.availableTrucksDesc', { availablePercentage: 20 })}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2"><Wrench className="text-accent"/> {t('fleetDashboard.maintenance')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">{t('fleetDashboard.maintenanceDesc', { maintenancePercentage: 10 })}</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2"><CircleDollarSign className="text-accent"/> {t('fleetDashboard.monthlyRevenue')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹12,50,000</div>
            <p className="text-xs text-muted-foreground">{t('fleetDashboard.monthlyRevenueDesc')}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Live Truck Status */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t('fleetDashboard.liveTruckStatus')}</CardTitle>
            <CardDescription>{t('fleetDashboard.liveTruckStatusDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Truck ID</TableHead>
                  <TableHead>Driver</TableHead>
                  <TableHead>Route</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>ETA</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {liveTrucks.map((truck) => (
                  <TableRow key={truck.id}>
                    <TableCell className="font-medium">{truck.id}</TableCell>
                    <TableCell>{truck.driver}</TableCell>
                    <TableCell>{truck.origin} → {truck.destination}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusBadgeClass(truck.status)}>{truck.status}</Badge>
                    </TableCell>
                    <TableCell>{truck.eta}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Bell className="text-accent" /> Alerts</CardTitle>
            <CardDescription>Recent critical events from the fleet.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {alertsData.map((alert) => (
                <div key={alert.id} className="flex items-start gap-3">
                    {getAlertIcon(alert.severity)}
                    <p className="text-sm text-muted-foreground flex-1">{alert.message}</p>
                </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Users className="text-accent"/>{t('fleetDashboard.driverManagement')}</CardTitle>
                <CardDescription>{t('fleetDashboard.driverManagementDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
                 {countsLoading ? <Loader2 className="h-8 w-8 animate-spin"/> : <p className="text-3xl font-bold">{driverCount}</p>}
                 <p className="text-xs text-muted-foreground mb-4">Total Drivers Registered</p>
                <Button variant="outline" className="w-full mt-3" asChild>
                    <Link href="/fleet-dashboard/drivers">{t('fleetDashboard.manageAllDriversButton')}</Link>
                </Button>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><UserCheck className="text-accent"/>{t('fleetDashboard.findNewDrivers')}</CardTitle>
                <CardDescription>{t('fleetDashboard.findNewDriversDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-bold">12</p>
                <p className="text-xs text-muted-foreground mb-4">Driver Candidates Available</p>
                 <Button className="w-full" asChild>
                    <Link href="/fleet-dashboard/find-drivers">{t('fleetDashboard.browseCandidatesButton')}</Link>
                </Button>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Truck className="text-accent"/>{t('fleetDashboard.vehicleManagement')}</CardTitle>
                <CardDescription>{t('fleetDashboard.vehicleManagementDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
                {countsLoading ? <Loader2 className="h-8 w-8 animate-spin"/> : <p className="text-3xl font-bold">{vehicleCount}</p>}
                <p className="text-xs text-muted-foreground mb-4">Total Vehicles in Fleet</p>
                 <Button className="w-full" asChild>
                    <Link href="/fleet-dashboard/vehicles">{t('fleetDashboard.manageVehiclesButton')}</Link>
                </Button>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><FileText className="text-accent"/>{t('fleetDashboard.financialReports')}</CardTitle>
                <CardDescription>{t('fleetDashboard.financialReportsDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
                 <Button className="w-full" asChild>
                    <Link href="/fleet-dashboard/financial-reports">{t('fleetDashboard.viewReportsButton')}</Link>
                </Button>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><ShieldCheck className="text-accent"/>{t('fleetDashboard.complianceDocs')}</CardTitle>
                <CardDescription>{t('fleetDashboard.complianceDocsDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
                 <Button className="w-full" asChild>
                    <Link href="/fleet-dashboard/compliance">{t('fleetDashboard.viewComplianceButton')}</Link>
                </Button>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Sparkles className="text-accent"/>{t('fleetDashboard.aiAssistant')}</CardTitle>
                <CardDescription>{t('fleetDashboard.aiAssistantDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
                 <Button className="w-full" asChild>
                    <Link href="/">{t('fleetDashboard.openAIAssistantButton')}</Link>
                </Button>
            </CardContent>
        </Card>
    </div>


      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BarChart3 className="text-accent" /> {t('fleetDashboard.businessAnalytics')}</CardTitle>
            <CardDescription>{t('fleetDashboard.businessAnalyticsDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ChartContainer config={businessAnalyticsChartConfig} className="h-[300px] w-full">
              <RechartsBarChart data={businessAnalyticsChartData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} padding={{ left: 10 }} />
                <YAxis />
                <Tooltip
                  content={<ShadChartTooltipContent indicator="dot" />}
                />
                <Legend content={<ShadChartLegendContent />} />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
                <Bar dataKey="expenses" fill="var(--color-expenses)" radius={4} />
              </RechartsBarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><MapPin className="text-accent" /> {t('fleetDashboard.liveTruckTracking')}</CardTitle>
            <CardDescription>{t('fleetDashboard.liveTruckTrackingDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <iframe
              src="https://maps.google.com/maps?q=Mumbai&t=&z=11&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="300"
              style={{ border: 0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="rounded-b-lg"
              title="Live Truck Map"
              data-ai-hint="street map"
            ></iframe>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
