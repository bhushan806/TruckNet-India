
// src/app/road-rules/page.tsx
"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowLeft, BookText, AlertTriangle, ShieldCheck, FileText as FileTextIcon } from "lucide-react";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const safetyRules = [
    { id: "rule-1", title: "Maintain Safe Following Distance", description: "Always keep a safe distance from the vehicle in front of you. The 'three-second rule' is a good guideline in ideal conditions." },
    { id: "rule-2", title: "Regularly Check Mirrors", description: "Be aware of your surroundings at all times by checking your mirrors every 5-8 seconds." },
    { id: "rule-3", title: "Avoid Distractions", description: "Do not use your mobile phone while driving. Set your route and music before you start your trip." },
    { id: "rule-4", title: "Vehicle Maintenance Checks", description: "Before each trip, perform a pre-trip inspection. Check tires, brakes, lights, and fluid levels." },
];

const documentRules = [
    { id: "doc-1", title: "Driving License", description: "Must be valid and appropriate for the class of vehicle you are driving." },
    { id: "doc-2", title: "Registration Certificate (RC)", description: "The vehicle's RC book must always be in the vehicle." },
    { id: "doc-3", title: "Pollution Under Control (PUC)", description: "A valid PUC certificate is mandatory and must be up-to-date." },
    { id: "doc-4", title: "Vehicle Insurance", description: "A valid insurance policy covering the vehicle is required at all times." },
    { id: "doc-5", title: "Permits", description: "Ensure you have all necessary national, state, or special permits for the cargo and route." },
];


export default function RoadRulesPage() {

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/homepage">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
          </Button>
          <h1 className="text-3xl font-bold text-primary mt-4 flex items-center gap-2">
            <BookText className="h-8 w-8" /> Rules of the Road
          </h1>
          <p className="text-muted-foreground">
            A guide to essential driving regulations and safety best practices.
          </p>
        </div>
      </div>

       <Alert variant="default" className="bg-amber-50 border-amber-300 text-amber-800">
            <AlertTriangle className="h-5 w-5 !text-amber-600"/>
            <AlertTitle className="font-semibold">Disclaimer</AlertTitle>
            <AlertDescription>
              This is a general guide and not a substitute for official regulations. Always refer to the latest government-issued rules.
            </AlertDescription>
        </Alert>

      <div>
        <h2 className="text-2xl font-semibold text-foreground mb-4">Key Areas of Focus</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="hover:border-primary/50 transition-colors">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary">
                        <ShieldCheck className="h-7 w-7"/>
                        Safety Rules
                    </CardTitle>
                    <CardDescription>
                        Practices to ensure the safety of the driver, cargo, and others on the road.
                    </CardDescription>
                </CardHeader>
            </Card>
             <Card className="hover:border-primary/50 transition-colors">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary">
                        <FileTextIcon className="h-7 w-7"/>
                        Mandatory Documents
                    </CardTitle>
                    <CardDescription>
                        The required legal documents that must be carried in the vehicle at all times.
                    </CardDescription>
                </CardHeader>
            </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
            <CardHeader>
                <CardTitle>Essential Safety Rules</CardTitle>
            </CardHeader>
            <CardContent>
                <Accordion type="single" collapsible className="w-full">
                    {safetyRules.map(rule => (
                        <AccordionItem value={rule.id} key={rule.id}>
                            <AccordionTrigger>{rule.title}</AccordionTrigger>
                            <AccordionContent>
                                {rule.description}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Mandatory Documents</CardTitle>
            </CardHeader>
            <CardContent>
                 <Accordion type="single" collapsible className="w-full">
                    {documentRules.map(rule => (
                        <AccordionItem value={rule.id} key={rule.id}>
                            <AccordionTrigger>{rule.title}</AccordionTrigger>
                            <AccordionContent>
                                {rule.description}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
