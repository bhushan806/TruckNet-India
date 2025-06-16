// src/app/fleet-dashboard/find-drivers/page.tsx
"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, UserSearch, Briefcase, MapPinned, CalendarCheck2, Phone, Eye } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";

interface DriverCandidate {
  id: string;
  name: string;
  experienceYears: number;
  licenceType: string;
  preferredRoutes: string[];
  availability: string;
  profileImageUrl: string;
  dataAiHint: string;
  briefStatement: string;
  contactStub: string; 
}

const sampleDriverCandidates: DriverCandidate[] = [
  {
    id: "CAND001",
    name: "Arjun Reddy",
    experienceYears: 8,
    licenceType: "HMV (All India)",
    preferredRoutes: ["Long Haul", "Interstate"],
    availability: "Immediate",
    profileImageUrl: "https://placehold.co/100x100.png",
    dataAiHint: "male driver portrait",
    briefStatement: "Experienced long-haul driver with a clean record and strong knowledge of national highways. Committed to safety and timely deliveries.",
    contactStub: "Contact Arjun",
  },
  {
    id: "CAND002",
    name: "Priya Sharma",
    experienceYears: 5,
    licenceType: "HMV (Regional - South)",
    preferredRoutes: ["Regional (South India)", "Perishable Goods"],
    availability: "2 Weeks Notice",
    profileImageUrl: "https://placehold.co/100x101.png",
    dataAiHint: "female driver portrait",
    briefStatement: "Skilled regional driver specializing in refrigerated transport. Familiar with southern routes and dedicated to maintaining cargo integrity.",
    contactStub: "Contact Priya",
  },
  {
    id: "CAND003",
    name: "Mohan Singh",
    experienceYears: 12,
    licenceType: "HMV (Tanker Specialization)",
    preferredRoutes: ["Bulk Liquid Transport", "Western Corridor"],
    availability: "Immediate",
    profileImageUrl: "https://placehold.co/101x100.png",
    dataAiHint: "senior male driver",
    briefStatement: "Veteran driver with extensive experience in tanker operations. Strong focus on safety protocols and hazardous materials handling.",
    contactStub: "Contact Mohan",
  },
  {
    id: "CAND004",
    name: "Sunita Devi",
    experienceYears: 3,
    licenceType: "HMV (North India)",
    preferredRoutes: ["City Logistics (NCR)", "E-commerce Delivery"],
    availability: "1 Week Notice",
    profileImageUrl: "https://placehold.co/101x101.png",
    dataAiHint: "young female driver",
    briefStatement: "Energetic and reliable driver with experience in fast-paced city logistics and e-commerce deliveries. Quick learner and adaptable.",
    contactStub: "Contact Sunita",
  },
];

export default function FindDriversPage() {
  const { toast } = useToast();

  const handleViewProfile = (driverName: string) => {
    toast({
      title: "View Profile",
      description: `Viewing full profile for ${driverName} - Feature coming soon!`,
    });
  };

  const handleContactDriver = (contactStub: string) => {
     toast({
      title: "Contact Driver",
      description: `Initiating contact with ${contactStub.split(' ')[1]} - Platform messaging feature coming soon!`,
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/fleet-dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
          <h1 className="text-3xl font-bold text-primary mt-4 flex items-center gap-2">
            <UserSearch className="h-8 w-8" /> Find New Drivers
          </h1>
          <p className="text-muted-foreground">
            Browse available driver candidates to join your fleet.
          </p>
        </div>
        <Button onClick={() => toast({ title: "Post Job", description: "Job posting feature coming soon!"})}>
            Post Job Opening
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sampleDriverCandidates.map((candidate) => (
          <Card key={candidate.id} className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardHeader className="flex flex-row items-start gap-4 space-y-0 p-4 bg-muted/30">
                <Avatar className="h-20 w-20 border-2 border-primary">
                  <Image src={candidate.profileImageUrl} alt={candidate.name} width={80} height={80} data-ai-hint={candidate.dataAiHint} className="object-cover"/>
                </Avatar>
                <div className="flex-1">
                    <CardTitle className="text-xl text-primary">{candidate.name}</CardTitle>
                    <CardDescription className="text-sm">
                        <Briefcase className="inline-block h-4 w-4 mr-1.5 text-accent" />
                        {candidate.experienceYears} Years Experience
                    </CardDescription>
                     <CardDescription className="text-sm mt-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-contact inline-block h-4 w-4 mr-1.5 text-accent"><path d="M17 18a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2"/><rect width="18" height="18" x="3" y="4" rx="2"/><circle cx="12" cy="10" r="2"/><line x1="8" x2="8" y1="2" y2="4"/><line x1="16" x2="16" y1="2" y2="4"/></svg>
                        {candidate.licenceType}
                    </CardDescription>
                </div>
            </CardHeader>
            <CardContent className="p-4 flex-grow space-y-3">
              <div>
                <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1">Bio</h4>
                <p className="text-sm text-foreground/90 leading-relaxed">{candidate.briefStatement}</p>
              </div>
              
              <div>
                <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 flex items-center gap-1.5">
                    <MapPinned className="h-4 w-4 text-accent"/> Preferred Routes
                </h4>
                <div className="flex flex-wrap gap-1.5">
                    {candidate.preferredRoutes.map(route => (
                        <Badge key={route} variant="secondary">{route}</Badge>
                    ))}
                </div>
              </div>
               <div>
                 <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1.5 flex items-center gap-1.5">
                    <CalendarCheck2 className="h-4 w-4 text-accent"/> Availability
                </h4>
                 <p className="text-sm font-medium text-foreground">{candidate.availability}</p>
               </div>

            </CardContent>
            <CardFooter className="p-4 border-t flex items-center justify-between gap-2">
               <Button variant="outline" size="sm" onClick={() => handleContactDriver(candidate.contactStub)}>
                    <Phone className="mr-2 h-4 w-4" /> {candidate.contactStub}
                </Button>
              <Button size="sm" onClick={() => handleViewProfile(candidate.name)}>
                <Eye className="mr-2 h-4 w-4" /> View Full Profile
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
