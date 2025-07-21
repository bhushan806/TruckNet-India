// src/app/ai-tools-components/MatchingLoadsDisplay.tsx
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Check, Info, IndianRupee, MapPin, Search, Truck, Phone } from "lucide-react";
import React, { useState } from 'react';
import { FindMatchingLoadsOutput } from "@/ai/flows/find-matching-loads-flow";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";

interface MatchingLoadsDisplayProps {
  result: FindMatchingLoadsOutput | null;
}

export function MatchingLoadsDisplay({ result }: MatchingLoadsDisplayProps) {
  if (!result) {
    return null;
  }

  const { matchedLoads } = result;
  
  return (
    <Card className="w-full max-w-2xl mt-8 shadow-2xl">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center text-primary flex items-center justify-center gap-2">
          <Search className="h-7 w-7" /> Load Matching Results
        </CardTitle>
        <CardDescription className="text-center">
            {matchedLoads.length > 0
                ? `The AI Assistant found ${matchedLoads.length} suitable loads.`
                : "The AI Assistant could not find any suitable loads based on the criteria."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {matchedLoads.length > 0 ? (
            matchedLoads.map((load, index) => (
                <React.Fragment key={load.loadId}>
                    {index > 0 && <Separator />}
                    <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                           <h3 className="font-semibold text-lg text-accent">{load.origin} → {load.destination}</h3>
                           <Badge variant="outline"><Truck className="h-3 w-3 mr-1.5" /> Requirement: {load.requirements}</Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                            <p className="flex items-center"><MapPin className="h-4 w-4 mr-2 text-muted-foreground" /> Cargo: <span className="font-medium ml-1">{load.cargo}</span></p>
                            <p className="flex items-center"><IndianRupee className="h-4 w-4 mr-2 text-muted-foreground" /> Payout: <span className="font-medium ml-1">₹{load.payout.toLocaleString()}</span></p>
                        </div>
                        <div>
                             <p className="flex items-start text-sm bg-muted/50 p-3 rounded-md border">
                                <Check className="h-4 w-4 mr-2 text-green-500 mt-0.5 flex-shrink-0" />
                                <span className="font-semibold mr-1">Justification:</span>
                                {load.justification}
                            </p>
                        </div>
                         <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="default" className="w-full sm:w-auto">
                              <Phone className="mr-2 h-4 w-4" /> Contact for Load
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                              <DialogTitle>Contact Information</DialogTitle>
                              <DialogDescription>
                                Contact details for the load: {load.origin} to {load.destination}.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                              <div className="grid grid-cols-4 items-center gap-4">
                                <p className="text-right text-muted-foreground">Name</p>
                                <p className="col-span-3 font-semibold">{load.contactPerson}</p>
                              </div>
                              <div className="grid grid-cols-4 items-center gap-4">
                                <p className="text-right text-muted-foreground">Phone</p>
                                <a href={`tel:${load.contactPhone}`} className="col-span-3 font-semibold text-primary hover:underline">{load.contactPhone}</a>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                    </div>
                </React.Fragment>
            ))
        ) : (
            <div className="text-center text-muted-foreground py-8">
                <p>Try adjusting the search criteria, such as location or capacity, to find more results.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
