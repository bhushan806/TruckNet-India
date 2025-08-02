
// src/app/driver-portal/assistance/page.tsx
"use client";

import React, { useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Siren, Phone, Wrench, Fuel, MapPin, Truck } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";

interface ServiceStation {
  id: string;
  name: string;
  distance: string;
  services: string[];
  contact: string;
  location: { lat: number; lng: number };
}

const mockServiceStations: ServiceStation[] = [
  { id: "ss-01", name: "Highway Auto Repair", distance: "5 km", services: ["Mechanical", "Towing"], contact: "+91-123-456-7890", location: { lat: 28.62, lng: 77.22 } },
  { id: "ss-02", name: "Singh's Truck Service", distance: "8 km", services: ["Mechanical", "Tires"], contact: "+91-123-456-7891", location: { lat: 28.65, lng: 77.23 } },
  { id: "ss-03", name: "24/7 Roadside Fuel & Go", distance: "12 km", services: ["Fuel", "Minor Repairs"], contact: "+91-123-456-7892", location: { lat: 28.60, lng: 77.25 } },
];

const driverLocation = { lat: 28.6139, lng: 77.2090, name: "Delhi" };

export default function RoadsideAssistancePage() {
  const { toast } = useToast();

  const handleSosClick = () => {
    toast({
      variant: "destructive",
      title: "SOS Alert Sent!",
      description: "Your location and alert have been sent to the fleet manager. (This is a prototype confirmation)",
      duration: 7000,
    });
  };

  const handleCallStation = (stationName: string, contact: string) => {
    toast({
      title: `Calling ${stationName}`,
      description: `Dialing ${contact} - Feature prototype.`,
    });
  };

  const mapUrl = useMemo(() => {
    const driverMarker = `&markers=color:red%7Clabel:YOU%7C${driverLocation.lat},${driverLocation.lng}`;
    const stationMarkers = mockServiceStations.map(station => 
      `&markers=color:blue%7Clabel:S%7C${station.location.lat},${station.location.lng}`
    ).join('');
    return `https://maps.google.com/maps?q=${driverLocation.lat},${driverLocation.lng}&z=12&ie=UTF8&iwloc=&output=embed${driverMarker}${stationMarkers}`;
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/driver-portal">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Driver Portal
          </Link>
        </Button>
        <h1 className="text-3xl font-bold text-primary mt-4 flex items-center gap-2">
          <Siren className="h-8 w-8" /> Roadside Assistance
        </h1>
        <p className="text-muted-foreground">
          Access emergency help and find nearby service stations.
        </p>
      </div>

      <Card className="shadow-2xl border-destructive bg-destructive/5">
        <CardHeader>
          <CardTitle className="text-2xl text-destructive flex items-center gap-2">
            <Siren className="h-7 w-7 animate-pulse" /> Emergency SOS
          </CardTitle>
          <CardDescription className="text-destructive/80">
            If you are in an emergency, press the button below to immediately notify your fleet manager with your location.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="destructive"
            size="lg"
            className="w-full h-16 text-xl font-bold"
            onClick={handleSosClick}
          >
            SEND SOS ALERT
          </Button>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><MapPin className="h-6 w-6 text-accent"/> Nearby Service Stations Map</CardTitle>
                <CardDescription>Your current location and verified service stations nearby (simulated).</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <div className="relative aspect-video w-full rounded-b-lg overflow-hidden">
                    <iframe
                        key={mapUrl}
                        src={mapUrl}
                        width="100%"
                        style={{ border:0 }}
                        allowFullScreen={true}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="rounded-b-md h-full w-full absolute"
                        title="Nearby Service Stations Map"
                        data-ai-hint="map service station"
                    ></iframe>
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Truck className="h-6 w-6 text-accent"/> Verified Service Stations</CardTitle>
                <CardDescription>List of nearby help points.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {mockServiceStations.map((station) => (
                    <div key={station.id} className="p-3 border rounded-md bg-muted/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div>
                            <p className="font-semibold text-foreground">{station.name}</p>
                            <p className="text-sm text-muted-foreground">{station.distance} away</p>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {station.services.map(service => (
                                    <div key={service} className="flex items-center text-xs text-foreground/80 gap-1">
                                        {service === 'Mechanical' && <Wrench className="h-3 w-3 text-accent" />}
                                        {service === 'Towing' && <Truck className="h-3 w-3 text-accent" />}
                                        {service === 'Tires' && <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-circle-dot text-accent"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="1"/></svg>}
                                        {service === 'Fuel' && <Fuel className="h-3 w-3 text-accent" />}
                                        {service === 'Minor Repairs' && <Wrench className="h-3 w-3 text-accent" />}
                                        <span>{service}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <Button size="sm" onClick={() => handleCallStation(station.name, station.contact)}>
                            <Phone className="mr-2 h-4 w-4"/> Call Now
                        </Button>
                    </div>
                ))}
            </CardContent>
        </Card>
      </div>

    </div>
  );
}
