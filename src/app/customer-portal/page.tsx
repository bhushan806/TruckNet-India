// src/app/customer-portal/page.tsx
'use client';

import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  PackageSearch, 
  HelpCircle, 
  MapPin, 
  History, 
  PlusCircle,
  Building2, 
  Fingerprint, 
  Star, 
  UserSquare2,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link"; 
import { useAuth } from "@/contexts/AuthContext";

const customerData = {
  industryName: "Precision Auto Parts Ltd.",
  customerID: "CUST-PAP-45678",
  rating: 4.5, 
  accountManager: {
    name: "Vikram Singh",
    email: "vikram.singh@trucknet.india",
    phone: "+91 98765 43210",
  },
};

export default function CustomerPortalPage() {
  const { toast } = useToast();
  const [shipmentSearchQuery, setShipmentSearchQuery] = useState("");
  const { userProfile, loading: authLoading } = useAuth();

  const handleSearchShipment = () => {
    if (!shipmentSearchQuery.trim()) {
      toast({
        variant: "destructive",
        title: "Search Error",
        description: "Please enter a search term.",
      });
      return;
    }
    toast({
      title: "Shipment Search",
      description: `Searching for: "${shipmentSearchQuery}" - Actual search API not implemented in prototype.`,
    });
  };

  const handlePlaceholderClick = (featureName: string) => {
    toast({
      title: `${featureName}`,
      description: "This feature is coming soon!",
    });
  };

  if (authLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Verifying access...</p>
      </div>
    );
  }

  if (userProfile?.role !== 'customer') {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center text-center p-4">
        <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
        <h1 className="text-2xl font-bold text-destructive">Access Denied</h1>
        <p className="mt-2 text-muted-foreground">You do not have permission to view the Customer Portal.</p>
        <p className="text-sm text-muted-foreground">This page is for customers only.</p>
        <Button asChild variant="default" className="mt-6">
          <Link href="/homepage">Go to Homepage</Link>
        </Button>
      </div>
    );
  }


  return (
    <div className="space-y-8">
      <Card className="bg-card border-none shadow-none p-0">
        <CardHeader className="p-0">
           <CardTitle className="text-3xl font-bold text-primary flex items-center gap-2">
             <UserSquare2 className="h-8 w-8"/>Customer Portal
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground mt-1">
            Welcome, {customerData.industryName}! Manage shipments, track deliveries, and book new transportation.
          </CardDescription>
        </CardHeader>
      </Card>

       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="md:col-span-2 lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-accent">
              <UserSquare2 className="h-6 w-6" />
              Account Information
            </CardTitle>
            <CardDescription>Your company details and contact information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                <Building2 className="h-4 w-4" /> Industry Name
              </p>
              <p className="font-semibold">{customerData.industryName}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                <Fingerprint className="h-4 w-4" /> Customer ID
              </p>
              <p className="font-semibold">{customerData.customerID}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                <Star className="h-4 w-4" /> Our Rating
              </p>
              <div className="flex items-center">
                {[...Array(Math.floor(customerData.rating))].map((_, i) => (
                  <Star key={`full-${i}`} className="h-5 w-5 text-yellow-400 fill-yellow-400" />
                ))}
                {customerData.rating % 1 !== 0 && (
                  // Half star simulation
                  <Star key="half" className="h-5 w-5 text-yellow-400" style={{ clipPath: 'inset(0 50% 0 0)' }} />
                )}
                {[...Array(5 - Math.ceil(customerData.rating))].map((_, i) => (
                  <Star key={`empty-${i}`} className="h-5 w-5 text-muted-foreground/50" />
                ))}
                <span className="ml-2 text-sm font-semibold">({customerData.rating}/5.0)</span>
              </div>
            </div>
            <div className="pt-2">
               <p className="text-sm font-medium text-muted-foreground">Assigned Account Manager</p>
               <p className="font-semibold">{customerData.accountManager.name}</p>
               <p className="text-xs text-muted-foreground">{customerData.accountManager.email}</p>
               <p className="text-xs text-muted-foreground">{customerData.accountManager.phone}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PackageSearch className="h-6 w-6 text-accent" />
              Find Your Shipment
            </CardTitle>
            <CardDescription>Enter Order ID, Origin, or Destination for updates.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
                <input 
                  type="text" 
                  placeholder="Search Order ID, Origin, Destination..." 
                  className="p-2 rounded-md border border-border bg-input flex-grow focus:ring-2 focus:ring-primary focus:border-primary outline-none text-sm"
                  value={shipmentSearchQuery}
                  onChange={(e) => setShipmentSearchQuery(e.target.value)}
                />
                <Button variant="default" onClick={handleSearchShipment}>Search</Button>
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
            <Link href="/customer-portal/invoices" passHref>
              <Button variant="outline" size="sm" className="mt-2 w-full">View All Invoices</Button>
            </Link>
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
            <Link href="/customer-portal/order-history" passHref>
              <Button variant="outline" size="sm" className="mt-2 w-full">View History</Button>
            </Link>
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
            <Link href="/customer-portal/book-shipment" passHref>
              <Button variant="default" size="sm" className="mt-2 w-full">Book Now</Button>
            </Link>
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
            <Button variant="outline" size="sm" className="mt-2" onClick={() => handlePlaceholderClick("Open Support Ticket")}>Open Support Ticket</Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-accent" /> 
              Live Shipment Route
            </CardTitle>
            <CardDescription>Real-time map view of your active shipment's route (simulated).</CardDescription>
        </CardHeader>
        <CardContent className="p-0"> 
             <iframe
                src="https://maps.google.com/maps?saddr=Mumbai%20Port%2C%20India&daddr=Delhi%20Warehouse%2C%20India&output=embed"
                width="100%"
                style={{ border:0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="rounded-b-md h-[400px] md:h-[600px]"
                title="Customer Shipment Route Map"
                data-ai-hint="route map logistics"
             ></iframe>
             <p className="text-sm text-muted-foreground mt-2 text-center p-6 pt-2">Live map for currently tracked shipment route (simulated: Mumbai Port to Delhi Warehouse).</p>
        </CardContent>
      </Card>
    </div>
  );
}