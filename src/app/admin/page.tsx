// src/app/admin/page.tsx
'use client'; 

import React, { Suspense } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserCog, Settings2, BarChart3, FileSpreadsheet, Settings, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import dynamic from 'next/dynamic';
import { Skeleton } from "@/components/ui/skeleton";

const Bar = dynamic(() => import('recharts').then(mod => mod.Bar), { ssr: false });
const RechartsBarChart = dynamic(() => import('recharts').then(mod => mod.BarChart), { ssr: false });
const CartesianGrid = dynamic(() => import('recharts').then(mod => mod.CartesianGrid), { ssr: false });
const XAxis = dynamic(() => import('recharts').then(mod => mod.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(mod => mod.YAxis), { ssr: false });
const ResponsiveContainer = dynamic(() => import('recharts').then(mod => mod.ResponsiveContainer), { ssr: false });

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";

const systemOverviewChartData = [
  { month: "Jan", activeUsers: 120, apiCalls: 2.5, storageTB: 1.2 },
  { month: "Feb", activeUsers: 135, apiCalls: 2.8, storageTB: 1.3 },
  { month: "Mar", activeUsers: 150, apiCalls: 3.1, storageTB: 1.5 },
  { month: "Apr", activeUsers: 140, apiCalls: 2.9, storageTB: 1.6 },
  { month: "May", activeUsers: 160, apiCalls: 3.5, storageTB: 1.7 },
];

const systemOverviewChartConfig = {
  activeUsers: {
    label: "Active Users",
    color: "hsl(var(--chart-1))",
  },
  apiCalls: {
    label: "API Calls (M)",
    color: "hsl(var(--chart-2))",
  },
  storageTB: {
    label: "Storage (TB)",
    color: "hsl(var(--chart-4))", 
  },
} satisfies ChartConfig;

const ChartSkeleton = () => <Skeleton className="h-[350px] w-full" />;

export default function AdminPanelPage() {
  const { toast } = useToast();
  const { currentUser, loading } = useAuth(); // Removed role-specific state

  if (loading) {
    return (
      <div className="flex h-full min-h-[calc(100vh-8rem)] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const handlePlaceholderClick = (featureName: string) => {
    toast({
      title: `${featureName}`,
      description: "This feature is coming soon!",
    });
  };

  return (
    <div className="space-y-8">
      <Card className="bg-card border-none shadow-none p-0">
        <CardHeader className="p-0">
           <CardTitle className="text-3xl font-bold text-primary flex items-center gap-2">
             <Settings className="h-8 w-8"/> Admin Panel
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground mt-1">
            Manage users, system settings, and generate reports.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCog className="h-6 w-6 text-accent" />
              User Management
            </CardTitle>
            <CardDescription>Add, edit, or remove user accounts.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">150 Active Users</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => handlePlaceholderClick("Manage Users")}>Manage Users</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="h-6 w-6 text-accent" />
              System Settings
            </CardTitle>
            <CardDescription>Configure application parameters.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">API Keys & Integrations</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => handlePlaceholderClick("Configure Settings")}>Configure Settings</Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-accent" />
              Analytics & Reports
            </CardTitle>
            <CardDescription>View system-wide analytics data.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">Monthly Growth: +15%</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => handlePlaceholderClick("View Reports")}>View Reports</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-6 w-6 text-accent" />
              Data Export
            </CardTitle>
            <CardDescription>Export system data for analysis.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">Export User Data</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => handlePlaceholderClick("Export as CSV")}>Export as CSV</Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Overview Chart</CardTitle>
          <CardDescription>Monthly trends for key system metrics.</CardDescription>
        </CardHeader>
        <CardContent className="pr-0 pt-4">
          <Suspense fallback={<ChartSkeleton />}>
            <ChartContainer config={systemOverviewChartConfig} className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsBarChart accessibilityLayer data={systemOverviewChartData} margin={{ top: 5, right: 20, bottom: 20, left: 5 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => value.slice(0, 3)}
                  />
                  <YAxis
                    yAxisId="left"
                    orientation="left"
                    stroke="hsl(var(--foreground))"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    tickFormatter={(value) => `${value}`}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="hsl(var(--foreground))"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    tickFormatter={(value) => `${value}`}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dashed" />}
                  />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar yAxisId="left" dataKey="activeUsers" fill="var(--color-activeUsers)" radius={[4, 4, 0, 0]} name="Active Users" />
                  <Bar yAxisId="right" dataKey="apiCalls" fill="var(--color-apiCalls)" radius={[4, 4, 0, 0]} name="API Calls (M)" />
                  <Bar yAxisId="right" dataKey="storageTB" fill="var(--color-storageTB)" radius={[4, 4, 0, 0]} name="Storage (TB)" />
                </RechartsBarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </Suspense>
           <p className="text-sm text-muted-foreground mt-2 text-center p-6 pt-2 pb-4">
             Overall system health and usage statistics (Sample Data).
           </p>
        </CardContent>
      </Card>
    </div>
  );
}
