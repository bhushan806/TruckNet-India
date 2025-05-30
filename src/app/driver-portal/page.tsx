// src/app/driver-portal/page.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckSquare, DollarSign, Shield, TrendingUp, MapPin } from "lucide-react";
// Removed Image import as it's no longer used

export default function DriverPortalPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-primary">Driver Portal</h1>
      <p className="text-muted-foreground">
        Manage your trips, track earnings, monitor your safety scores, and view your current location.
      </p>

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
            <p className="text-lg font-semibold">Next Trip: MUM-DEL-00123</p>
            <p className="text-sm text-muted-foreground">Starts: Tomorrow, 8:00 AM</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-6 w-6 text-accent" />
              Earnings Tracker
            </CardTitle>
            <CardDescription>Monitor your earnings and payments.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">This Month: ₹45,000</p>
            <p className="text-sm text-muted-foreground">Last Payment: ₹22,000 on 15th</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-accent" />
              Safety Score
            </CardTitle>
            <CardDescription>Your current driver safety rating.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">88/100</p>
            <div className="flex items-center text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4 mr-1 text-green-500" />
              <span>Improving</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Performance Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="aspect-video w-full bg-muted rounded-md flex items-center justify-center">
              <p className="text-lg text-foreground">Driver Performance Chart (Placeholder)</p>
            </div>
            <p className="text-sm text-muted-foreground mt-2 text-center">Visualization of driving habits, efficiency, etc. (Placeholder)</p>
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
          <CardContent className="p-0"> {/* Adjusted padding for iframe */}
            <iframe
              src="https://maps.google.com/maps?q=New%20Delhi%2C%20India&t=&z=12&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="450" // You might want to adjust height or use aspect ratio classes
              style={{ border:0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="rounded-b-md" // Apply rounding to bottom if card content has p-0
            ></iframe>
            <p className="text-sm text-muted-foreground mt-2 text-center p-6 pt-2">Your current GPS location (simulated: New Delhi).</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
