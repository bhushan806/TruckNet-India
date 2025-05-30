// src/app/owner-portal/page.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Truck,
  Users,
  DollarSign,
  PieChart,
  Wrench,
  FileText,
  BarChart3,
  ShieldCheck,
  ExternalLink
} from "lucide-react";
import Link from "next/link";

const totalTrucks = 25;
const activeTrucks = 18;
const utilizationPercentage = (activeTrucks / totalTrucks) * 100;

export default function OwnerPortalPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-primary">Owner Portal</h1>
      <p className="text-muted-foreground">
        Manage your fleet, track financials, and oversee your transportation business operations.
      </p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Trucks</CardTitle>
            <Truck className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalTrucks}</div>
            <p className="text-xs text-muted-foreground">Owned and operated vehicles</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fleet Utilization</CardTitle>
            <PieChart className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{utilizationPercentage.toFixed(0)}%</div>
            <p className="text-xs text-muted-foreground">{activeTrucks} of {totalTrucks} trucks currently active</p>
            <Progress value={utilizationPercentage} className="mt-2 h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">₹12,50,000</div> {/* Placeholder */}
            <p className="text-xs text-muted-foreground">Current month estimate</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Operational Costs</CardTitle>
            <DollarSign className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">₹4,80,000</div> {/* Placeholder */}
            <p className="text-xs text-muted-foreground">Fuel, maintenance, salaries</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-6 w-6 text-accent" />
              Live Fleet Overview
            </CardTitle>
            <CardDescription>Monitor real-time status of your trucks.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="mb-2 text-sm text-muted-foreground">View detailed truck locations, ETAs, and driver assignments.</p>
            <Link href="/fleet-dashboard" passHref>
              <Button variant="outline">
                Go to Fleet Dashboard <ExternalLink className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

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
            <Button variant="outline">View Reports</Button> {/* Placeholder */}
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
            <Button variant="outline">Manage Drivers</Button> {/* Placeholder */}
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
            <Button variant="outline">Manage Vehicles</Button> {/* Placeholder */}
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
            <Button variant="outline">View Compliance Status</Button> {/* Placeholder */}
          </CardContent>
        </Card>
      </div>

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
             <p className="text-lg text-foreground">Owner KPI Chart (Placeholder)</p>
          </div>
           <p className="text-sm text-muted-foreground mt-2 text-center">Profitability trends, cost analysis, and fleet efficiency metrics (Placeholder)</p>
        </CardContent>
      </Card>
    </div>
  );
}
