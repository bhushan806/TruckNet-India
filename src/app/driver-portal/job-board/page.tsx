// src/app/driver-portal/job-board/page.tsx
"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { ArrowLeft, Briefcase, MapPin, IndianRupee, Hand, Filter } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

interface AvailableLoad {
  id: string;
  origin: string;
  destination: string;
  cargo: string;
  payout: string;
  distance: string;
}

// Sample data for available loads
const sampleAvailableLoads: AvailableLoad[] = [
  { id: "LOAD-001", origin: "Pune, MH", destination: "Bengaluru, KA", cargo: "Auto Parts, 12 Tons", payout: "₹45,000", distance: "840 km" },
  { id: "LOAD-002", origin: "Mumbai, MH", destination: "Ahmedabad, GJ", cargo: "Textiles, 8 Tons", payout: "₹30,000", distance: "525 km" },
  { id: "LOAD-003", origin: "Nagpur, MH", destination: "Hyderabad, TS", cargo: "Oranges, 15 Tons", payout: "₹40,000", distance: "500 km" },
  { id: "LOAD-004", origin: "Nashik, MH", destination: "Surat, GJ", cargo: "Grapes, 10 Tons", payout: "₹22,000", distance: "230 km" },
  { id: "LOAD-005", origin: "Delhi", destination: "Jaipur, RJ", cargo: "Electronics, 5 Tons", payout: "₹18,000", distance: "270 km" },
];

export default function JobBoardPage() {
  const { toast } = useToast();

  const handleAcceptJob = (loadId: string) => {
    toast({
      title: "Job Accepted (Simulated)",
      description: `You have accepted job ${loadId}. A notification has been sent to the fleet manager for confirmation.`,
      duration: 5000,
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/driver-portal">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Driver Portal
            </Link>
          </Button>
          <h1 className="text-3xl font-bold text-primary mt-4 flex items-center gap-2">
            <Briefcase className="h-8 w-8" /> Job Board
          </h1>
          <p className="text-muted-foreground">
            Browse and accept available loads to keep your truck moving.
          </p>
        </div>
        <Button variant="outline" onClick={() => toast({title: "Filter jobs - Coming soon!"})}>
            <Filter className="mr-2 h-4 w-4" /> Filter Jobs
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sampleAvailableLoads.map((load) => (
          <Card key={load.id} className="flex flex-col">
            <CardHeader>
              <CardTitle className="text-primary">{load.origin} to {load.destination}</CardTitle>
              <CardDescription>{load.cargo}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-2">
               <p className="flex items-center text-sm">
                 <MapPin className="h-4 w-4 mr-2 text-accent" />
                 Distance: <span className="font-medium ml-1">{load.distance}</span>
               </p>
               <p className="flex items-center text-lg">
                 <IndianRupee className="h-5 w-5 mr-1 text-accent" />
                 Payout: <span className="font-bold ml-1">{load.payout}</span>
               </p>
            </CardContent>
            <CardFooter>
              <Button className="w-full" onClick={() => handleAcceptJob(load.id)}>
                <Hand className="mr-2 h-4 w-4" /> Accept Job
              </Button>
            </CardFooter>
          </Card>
        ))}
         {sampleAvailableLoads.length === 0 && (
          <Card className="col-span-full">
            <CardContent className="py-10 text-center">
              <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No available loads at the moment. Please check back later.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
