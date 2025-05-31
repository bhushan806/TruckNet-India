
// src/app/driver-portal/page.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Image from "next/image"; 
import { 
  CheckSquare, 
  DollarSign, 
  Shield, 
  TrendingUp, 
  MapPin, 
  UserCircle, 
  BadgeIndianRupee, 
  Award, 
  Truck, 
  ClipboardList, 
  Power 
} from "lucide-react";

// Placeholder driver data
const driverData = {
  name: "Ramesh Kumar",
  licenceId: "MH1420230012345",
  dutyStatus: "On Duty" as "On Duty" | "Off Duty", 
  assignedTruckId: "TN-001",
  yearsOfExperience: 7,
  nextTrip: "MUM-DEL-00123",
  nextTripStartTime: "Tomorrow, 8:00 AM",
  monthlyEarnings: "₹52,000",
  lastPayment: "₹25,000 on 15th July",
  safetyScore: 92,
  safetyScoreTrend: "Improving" as "Improving" | "Steady" | "Declining",
  currentLocationQuery: "Nagpur, Maharashtra, India", 
};

export default function DriverPortalPage() {
  return (
    <div className="space-y-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
          <UserCircle className="h-8 w-8" />
          Driver Portal
        </h1>
        <p className="text-muted-foreground mt-1">
          Welcome, {driverData.name}! Manage your trips, track earnings, and monitor your performance.
        </p>
      </header>

      {/* Driver Profile Card */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2 text-accent">
            <UserCircle className="h-6 w-6" />
            My Profile
          </CardTitle>
          <CardDescription>Your personal and professional information.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Full Name</p>
            <p className="text-lg font-semibold">{driverData.name}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground flex items-center gap-1">
              <ClipboardList className="h-4 w-4" /> Licence ID
            </p>
            <p className="text-lg font-semibold">{driverData.licenceId}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground flex items-center gap-1">
               <Power className="h-4 w-4" /> Duty Status
            </p>
            <Badge variant={driverData.dutyStatus === "On Duty" ? "default" : "secondary"} className={driverData.dutyStatus === "On Duty" ? "bg-green-600 text-white" : ""}>
              {driverData.dutyStatus}
            </Badge>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground flex items-center gap-1">
              <Truck className="h-4 w-4" /> Assigned Truck
            </p>
            <p className="text-lg font-semibold">{driverData.assignedTruckId}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Years of Experience</p>
            <p className="text-lg font-semibold">{driverData.yearsOfExperience} Years</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-6 w-6 text-accent" />
              My Trips
            </CardTitle>
            <CardDescription>View upcoming and completed trips.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">Next: {driverData.nextTrip}</p>
            <p className="text-sm text-muted-foreground">Starts: {driverData.nextTripStartTime}</p>
            <Button variant="outline" size="sm" className="mt-3">View All Trips</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BadgeIndianRupee className="h-6 w-6 text-accent" />
              Earnings Tracker
            </CardTitle>
            <CardDescription>Monitor your earnings and payments.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">This Month: {driverData.monthlyEarnings}</p>
            <p className="text-sm text-muted-foreground">Last Payment: {driverData.lastPayment}</p>
            <Button variant="outline" size="sm" className="mt-3">View Earnings Details</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-6 w-6 text-accent" />
              Safety Score
            </CardTitle>
            <CardDescription>Your current driver safety rating.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{driverData.safetyScore}<span className="text-base font-normal text-muted-foreground">/100</span></p>
            <div className={`flex items-center text-sm mt-1 ${driverData.safetyScoreTrend === "Improving" ? "text-green-500" : "text-muted-foreground"}`}>
              {driverData.safetyScoreTrend === "Improving" && <TrendingUp className="h-4 w-4 mr-1" />}
              <span>{driverData.safetyScoreTrend}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Performance Analytics</CardTitle>
             <CardDescription>Insights into your driving efficiency, on-time performance, and safety habits.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="relative aspect-video w-full rounded-t-md overflow-hidden">
              <Image
                src="https://placehold.co/600x338.png"
                alt="Driver Performance Analytics Chart"
                layout="fill"
                objectFit="cover"
                data-ai-hint="performance chart"
              />
            </div>
            <p className="text-sm text-muted-foreground mt-2 text-center p-6 pt-2">Detailed breakdown of your on-road metrics: fuel efficiency, on-time delivery rate, and safety events (simulated chart).</p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-6 w-6 text-accent" />
              My Current Location
            </CardTitle>
            <CardDescription>Real-time map view of your truck (simulated).</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <iframe
              src={`https://maps.google.com/maps?q=${encodeURIComponent(driverData.currentLocationQuery)}&t=&z=12&ie=UTF8&iwloc=&output=embed`}
              width="100%"
              height="450"
              style={{ border:0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="rounded-b-md"
              title="Driver Current Location Map"
              data-ai-hint="street map"
            ></iframe>
            <p className="text-sm text-muted-foreground mt-2 text-center p-6 pt-2">Your current GPS location (simulated: {driverData.currentLocationQuery}).</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
