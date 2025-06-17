
// src/app/fleet-dashboard/find-drivers/page.tsx
"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, UserSearch, Briefcase, MapPinned, CalendarCheck2, Phone, Eye, PlusSquare, FileText } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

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

const postJobFormSchema = z.object({
  jobTitle: z.string().min(3, "Job title must be at least 3 characters"),
  experienceRequired: z.string().min(1, "Experience requirement is needed (e.g., '2+ years' or 'None')"),
  licenseTypeRequired: z.string().min(3, "License type is required"),
  jobDescription: z.string().min(10, "Job description must be at least 10 characters"),
  location: z.string().min(3, "Location or region is required"),
  salaryRange: z.string().optional(),
  contactInfo: z.string().min(5, "Contact information for applications is required"),
});

type PostJobFormValues = z.infer<typeof postJobFormSchema>;


export default function FindDriversPage() {
  const { toast } = useToast();
  const [isPostJobDialogOpen, setIsPostJobDialogOpen] = useState(false);

  const jobForm = useForm<PostJobFormValues>({
    resolver: zodResolver(postJobFormSchema),
    defaultValues: {
      jobTitle: "",
      experienceRequired: "",
      licenseTypeRequired: "",
      jobDescription: "",
      location: "",
      salaryRange: "",
      contactInfo: "",
    }
  });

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

  const onPostJobSubmit = (data: PostJobFormValues) => {
    console.log("Job Posting Data:", data);
    toast({
      title: "Job Posted Successfully!",
      description: `Your job opening for "${data.jobTitle}" has been listed (prototype).`,
    });
    jobForm.reset();
    setIsPostJobDialogOpen(false);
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
        <Dialog open={isPostJobDialogOpen} onOpenChange={setIsPostJobDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setIsPostJobDialogOpen(true)}>
              <PlusSquare className="mr-2 h-5 w-5" /> Post Job Opening
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2"><FileText className="h-6 w-6"/>Post New Job Opening</DialogTitle>
              <DialogDescription>
                Fill in the details below to list a job opening for drivers.
              </DialogDescription>
            </DialogHeader>
            <Form {...jobForm}>
              <form onSubmit={jobForm.handleSubmit(onPostJobSubmit)}>
                <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
                  <FormField
                    control={jobForm.control}
                    name="jobTitle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Job Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Long Haul Truck Driver" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={jobForm.control}
                    name="experienceRequired"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Experience Required</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 5+ years HMV driving" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={jobForm.control}
                    name="licenseTypeRequired"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>License Type Required</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., HMV - All India Permit" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={jobForm.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location / Region</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Pan India, or specific routes like Mumbai-Delhi" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={jobForm.control}
                    name="salaryRange"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Salary Range (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., ₹30,000 - ₹45,000 per month" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={jobForm.control}
                    name="jobDescription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Job Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Provide details about responsibilities, routes, vehicle types, etc." 
                            className="min-h-[100px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={jobForm.control}
                    name="contactInfo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Application Contact Info</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Email hr@example.com or call 123-456-7890" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <DialogFooter className="mt-4 pt-4 border-t">
                  <DialogClose asChild>
                    <Button type="button" variant="outline" onClick={() => jobForm.reset()}>Cancel</Button>
                  </DialogClose>
                  <Button type="submit">Post Job</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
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
         {sampleDriverCandidates.length === 0 && (
          <Card className="md:col-span-2 lg:col-span-3">
            <CardContent className="py-10 text-center">
              <UserSearch className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No driver candidates currently listed.</p>
              <p className="text-sm text-muted-foreground mt-1">Consider posting a job opening to attract new talent.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

