// src/app/customer-portal/page.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, PackageSearch, HelpCircle, MapPin } from "lucide-react";

export default function CustomerPortalPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-primary">Customer Portal</h1>
      <p className="text-muted-foreground">
        Track your orders, view delivery updates, and manage invoices.
      </p>

       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PackageSearch className="h-6 w-6 text-accent" />
              Track Order
            </CardTitle>
            <CardDescription>Enter your tracking ID to see live updates.</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Placeholder for tracking input */}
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
              <HelpCircle className="h-6 w-6 text-accent" />
              Support
            </CardTitle>
            <CardDescription>Get help with your orders or account.</CardDescription>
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
            <CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5 text-accent" /> Current Shipment Location</CardTitle>
        </CardHeader>
        <CardContent>
             <div className="aspect-video w-full bg-muted rounded-md flex items-center justify-center">
                <p className="text-lg text-foreground">Shipment Location Map (Placeholder)</p>
             </div>
             <p className="text-sm text-muted-foreground mt-2 text-center">Live map for currently tracked shipment (Placeholder)</p>
        </CardContent>
      </Card>
    </div>
  );
}
