
// src/app/road-rules/page.tsx
"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, BookText, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Image from 'next/image';

interface Rule {
  id: string;
  title: string;
  description: string;
}

interface RuleCategory {
  categoryId: string;
  categoryName: string;
  rules: Rule[];
}

interface CountryRules {
  countryCode: string;
  countryName: string;
  categories: RuleCategory[];
}

const allCountryRules: CountryRules[] = [
  {
    countryCode: "IN",
    countryName: "India",
    categories: [
      {
        categoryId: "IN_SPEED",
        categoryName: "Speed Limits (General Guidelines)",
        rules: [
          { id: "IN_SPEED_1", title: "Residential Areas", description: "Generally 30-50 km/h, varies by local municipality." },
          { id: "IN_SPEED_2", title: "Urban Roads", description: "Typically 50-60 km/h, check local signage." },
          { id: "IN_SPEED_3", title: "Highways/Expressways", description: "80-120 km/h for cars, varies for other vehicles. Clearly marked." },
        ],
      },
      {
        categoryId: "IN_DOCS",
        categoryName: "Essential Documents",
        rules: [
          { id: "IN_DOCS_1", title: "Driving License", description: "Valid driving license for the class of vehicle being driven." },
          { id: "IN_DOCS_2", title: "Registration Certificate (RC)", description: "Vehicle must be registered and RC carried." },
          { id: "IN_DOCS_3", title: "Pollution Under Control (PUC) Certificate", description: "Valid PUC certificate is mandatory." },
          { id: "IN_DOCS_4", title: "Vehicle Insurance", description: "Valid third-party or comprehensive insurance policy." },
        ],
      },
      {
        categoryId: "IN_OVERTAKE",
        categoryName: "Overtaking",
        rules: [
          { id: "IN_OVERTAKE_1", title: "General Rule", description: "Overtake from the right after ensuring safety. Give proper signals." },
          { id: "IN_OVERTAKE_2", title: "No Overtaking Zones", description: "Do not overtake on sharp bends, junctions, or where prohibited by road markings/signs." },
        ],
      },
    ],
  },
  {
    countryCode: "US",
    countryName: "United States",
    categories: [
      {
        categoryId: "US_SPEED",
        categoryName: "Speed Limits (General Examples)",
        rules: [
          { id: "US_SPEED_1", title: "Residential Areas", description: "Often 25 mph (approx 40 km/h), but varies by state/city." },
          { id: "US_SPEED_2", title: "Interstate Highways (Urban)", description: "Typically 55-65 mph (approx 88-105 km/h)." },
          { id: "US_SPEED_3", title: "Interstate Highways (Rural)", description: "Can be 65-80 mph (approx 105-129 km/h) depending on the state." },
        ],
      },
      {
        categoryId: "US_TRAFFIC_SIG",
        categoryName: "Traffic Signals & Signs",
        rules: [
          { id: "US_TRAFFIC_SIG_1", title: "Red Light", description: "Complete stop before the stop line or crosswalk. Right turn on red may be permitted after stopping unless signed otherwise (varies by state)." },
          { id: "US_TRAFFIC_SIG_2", title: "Stop Sign", description: "Complete stop. Yield to traffic and pedestrians before proceeding." },
        ],
      },
      {
        categoryId: "US_SAFETY",
        categoryName: "Safety Regulations",
        rules: [
          { id: "US_SAFETY_1", title: "Seat Belts", description: "Mandatory for driver and usually all passengers, varies by state law (Primary vs. Secondary enforcement)." },
          { id: "US_SAFETY_2", title: "Child Restraints", description: "Specific laws for child safety seats based on age, weight, and height." },
        ],
      },
    ],
  },
  {
    countryCode: "UK",
    countryName: "United Kingdom",
    categories: [
      {
        categoryId: "UK_SPEED",
        categoryName: "Speed Limits (National Limits)",
        rules: [
          { id: "UK_SPEED_1", title: "Built-up Areas", description: "Generally 30 mph (approx 48 km/h) unless signs indicate otherwise." },
          { id: "UK_SPEED_2", title: "Single Carriageways", description: "Generally 60 mph (approx 97 km/h) for cars." },
          { id: "UK_SPEED_3", title: "Dual Carriageways & Motorways", description: "Generally 70 mph (approx 113 km/h) for cars." },
        ],
      },
      {
        categoryId: "UK_ROUND",
        categoryName: "Roundabouts",
        rules: [
          { id: "UK_ROUND_1", title: "Approaching", description: "Yield to traffic approaching from your right, unless road markings or signs indicate otherwise." },
          { id: "UK_ROUND_2", title: "Signalling", description: "Signal left before exiting. Signal right if turning right or going full circle. No signal needed if going straight ahead until passing the exit before yours." },
        ],
      },
      {
        categoryId: "UK_PARK",
        categoryName: "Parking Restrictions",
        rules: [
          { id: "UK_PARK_1", title: "Double Yellow Lines", description: "No parking at any time (some exceptions may apply, check local signs)." },
          { id: "UK_PARK_2", title: "Single Yellow Lines", description: "No parking during times shown on accompanying signs." },
        ],
      },
    ],
  },
];

export default function RoadRulesPage() {
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>(allCountryRules[0].countryCode);

  const selectedCountry = allCountryRules.find(c => c.countryCode === selectedCountryCode) || allCountryRules[0];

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
            <BookText className="h-8 w-8" /> Rules of the Road & Transportation
          </h1>
          <p className="text-muted-foreground">
            General guidelines and sample rules for selected countries.
          </p>
        </div>
      </div>

      <Alert variant="default" className="bg-amber-50 border-amber-300 text-amber-800">
        <AlertTriangle className="h-5 w-5 !text-amber-600" />
        <AlertTitle className="font-semibold">Disclaimer</AlertTitle>
        <AlertDescription>
          The information provided here is for general informational and demonstration purposes only.
          It is sample data and may not be accurate, complete, or up-to-date.
          Always consult official government sources and local authorities for current and precise transportation laws and regulations.
        </AlertDescription>
      </Alert>

      <Card className="overflow-hidden shadow-lg">
        <div className="relative aspect-[3/2] w-full">
            <Image
                src="https://placehold.co/600x400.png"
                alt="A highway with traffic signs to illustrate road rules"
                data-ai-hint="highway road signs"
                fill
                className="object-cover"
            />
        </div>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Select Country</CardTitle>
          <CardDescription>Choose a country to view its sample transportation rules.</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedCountryCode} onValueChange={setSelectedCountryCode}>
            <SelectTrigger className="w-full md:w-[280px]">
              <SelectValue placeholder="Select a country" />
            </SelectTrigger>
            <SelectContent>
              {allCountryRules.map((country) => (
                <SelectItem key={country.countryCode} value={country.countryCode}>
                  {country.countryName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedCountry && (
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold text-foreground">
            Sample Rules for {selectedCountry.countryName}
          </h2>
          {selectedCountry.categories.map((category) => (
            <Card key={category.categoryId} className="overflow-hidden">
              <CardHeader className="bg-muted/50">
                <CardTitle className="text-xl text-accent">{category.categoryName}</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {category.rules.length > 0 ? (
                  <Accordion type="single" collapsible className="w-full">
                    {category.rules.map((rule) => (
                      <AccordionItem value={rule.id} key={rule.id} className="last:border-b-0">
                        <AccordionTrigger className="px-6 py-4 text-left hover:bg-muted/30 transition-colors">
                          {rule.title}
                        </AccordionTrigger>
                        <AccordionContent className="px-6 pb-4 pt-2 text-muted-foreground bg-background">
                          {rule.description}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                ) : (
                  <p className="p-6 text-muted-foreground">No specific rules listed for this category.</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
