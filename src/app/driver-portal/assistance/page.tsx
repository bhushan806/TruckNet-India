// src/app/driver-portal/assistance/page.tsx
"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Siren, Wrench, PhoneCall } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// Simulated nearby service stations
const serviceStations = [
  { id: 1, name: "Highway Auto Repair", lat: 12.9716, lng: 77.5946, services: ["Tire Repair", "Engine Diagnostics"], phone: "+91 98765 43210" },
  { id: 2, name: "24/7 Truck Service", lat: 12.9829, lng: 77.7289, services: ["Towing", "All Mechanical Work"], phone: "+91 98765 43211" },
  { id: 3, name: "National Highway Garage", lat: 13.3364, lng: 77.7233, services: ["Tire & Battery", "Minor Repairs"], phone: "+91 98765 43212" },
];

const driverLocation = { lat: 12.9760, lng: 77.6200 }; // Slightly offset from a station

export default function RoadsideAssistancePage() {
  const { toast } = useToast();

  const handleSosClick = () => {
    toast({
      variant: "destructive",
      title: "SOS Alert Sent!",
      description: "Your location has been sent to the fleet manager. Help is on the way. (This is a prototype confirmation)",
      duration: 10000,
    });
  };

  const mapMarkers = serviceStations.map(station => `&markers=color:orange%7Clabel:${station.name[0]}%7C${station.lat},${station.lng}`).join('');
  const driverMarker = `&markers=color:blue%7Clabel:YOU%7C${driverLocation.lat},${driverLocation.lng}`;
  const mapUrl = `https://maps.google.com/maps?q=${driverLocation.lat},${driverLocation.lng}&z=11&ie=UTF8&iwloc=&output=embed${mapMarkers}${driverMarker}`;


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
            <Wrench className="h-8 w-8" /> Roadside Assistance
          </h1>
          <p className="text-muted-foreground">
            Emergency support and service station locator.
          </p>
        </div>
      </div>

      <Card className="border-destructive shadow-lg shadow-destructive/10">
        <CardHeader>
            <CardTitle className="text-2xl text-destructive flex items-center gap-2">
                <Siren className="h-7 w-7"/> Emergency SOS
            </CardTitle>
            <CardDescription>
                In case of an emergency, press the button below. This will immediately notify your fleet manager with your current location.
            </CardDescription>
        </CardHeader>
        <CardContent>
            <Button variant="destructive" size="lg" className="w-full text-lg py-6" onClick={handleSosClick}>
                <Siren className="mr-2 h-5 w-5" /> SEND SOS ALERT NOW
            </Button>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Nearby Service Stations</CardTitle>
            <CardDescription>
              A map showing nearby garages and service centers based on your current location (simulated).
            </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
             <iframe
                src={mapUrl}
                key={mapUrl}
                width="100%"
                height="450"
                style={{ border:0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="rounded-b-md"
                title="Nearby Service Stations Map"
                data-ai-hint="street map"
             ></iframe>
        </CardContent>
      </Card>

       <Card>
        <CardHeader>
          <CardTitle>Service Station List</CardTitle>
          <CardDescription>Contact information for nearby service centers.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {serviceStations.map(station => (
            <div key={station.id} className="p-4 border rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h3 className="font-semibold text-lg text-primary">{station.name}</h3>
                    <p className="text-sm text-muted-foreground">{station.services.join(' • ')}</p>
                </div>
                <Button variant="outline" asChild>
                    <a href={`tel:${station.phone}`}>
                        <PhoneCall className="mr-2 h-4 w-4" /> Call Now
                    </a>
                </Button>
            </div>
          ))}
        </CardContent>
       </Card>
    </div>
  );
}
