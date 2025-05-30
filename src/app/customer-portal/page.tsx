// src/app/customer-portal/page.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, PackageSearch, HelpCircle, MapPin, History, PlusCircle } from "lucide-react";
import Image from "next/image";

export default function CustomerPortalPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-primary">Customer Portal</h1>
      <p className="text-muted-foreground">
        Manage your shipments, track deliveries, access invoices, and book new transportation requests for your industry.
      </p>

       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PackageSearch className="h-6 w-6 text-accent" />
              Track Shipment
            </CardTitle>
            <CardDescription>Enter your tracking ID for live updates.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-2">
                <input type="text" placeholder="Enter Tracking ID" className="p-2 rounded-md border bg-input flex-grow" />
                <Button variant="default">Track</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-6 w-6 text-accent" />
              Manage Invoices
            </CardTitle>
            <CardDescription>View and download your invoices.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">INV-2024-07-001</p>
            <p className="text-sm text-muted-foreground">Due: 30 July 2024</p>
            <Button variant="outline" size="sm" className="mt-2">View All Invoices</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-6 w-6 text-accent" />
              Order History
            </CardTitle>
            <CardDescription>Review your past shipments and deliveries.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">52 Completed Orders</p>
             <p className="text-sm text-muted-foreground">Last order: #ORD-2024-06-150</p>
            <Button variant="outline" size="sm" className="mt-2">View History</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PlusCircle className="h-6 w-6 text-accent" />
              Book New Shipment
            </CardTitle>
            <CardDescription>Request new transportation for your materials.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">Available 24/7</p>
            <p className="text-sm text-muted-foreground">Get instant quotes for standard routes.</p>
            <Button variant="default" size="sm" className="mt-2">Book Now</Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="h-6 w-6 text-accent" />
              Support
            </CardTitle>
            <CardDescription>Get help with your shipments or account.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">Contact Us</p>
            <p className="text-sm text-muted-foreground">support@trucknet.india</p>
            <Button variant="outline" size="sm" className="mt-2">Open Support Ticket</Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-accent" /> 
              Live Shipment Location
            </CardTitle>
            <CardDescription>Real-time map view of your active shipments.</CardDescription>
        </CardHeader>
        <CardContent>
             <div className="aspect-video w-full bg-muted rounded-md flex items-center justify-center">
                <Image 
                  src="https://placehold.co/1200x600.png" 
                  alt="Live Map Placeholder" 
                  width={1200} 
                  height={600}
                  data-ai-hint="route map"
                  className="object-cover rounded-md w-full h-full" 
                />
             </div>
             <p className="text-sm text-muted-foreground mt-2 text-center">Live map for currently tracked shipment (Placeholder)</p>
        </CardContent>
      </Card>
    </div>
  );
}
