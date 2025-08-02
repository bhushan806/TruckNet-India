
// src/app/customer-portal/book-shipment/page.tsx
"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, PlusCircle, Send, CalendarDays, MapPin, Package, Sparkles, IndianRupee, Loader2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { EstimateTransportPriceOutput, estimateTransportPrice } from '@/ai/flows/estimate-transport-price-flow';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';

const bookShipmentSchema = z.object({
  origin: z.string().min(3, "Origin is required (min 3 chars)"),
  destination: z.string().min(3, "Destination is required (min 3 chars)"),
  cargoDescription: z.string().min(5, "Cargo description is required (min 5 chars)"),
  desiredPickupDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Valid pickup date is required",
  }),
  specialInstructions: z.string().optional(),
  contactPerson: z.string().min(2, "Contact person name is required"),
  contactPhone: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Valid phone number is required"),
});

type BookShipmentFormValues = z.infer<typeof bookShipmentSchema>;

export default function BookShipmentPage() {
  const { toast } = useToast();
  const [isEstimating, setIsEstimating] = useState(false);
  const [priceEstimate, setPriceEstimate] = useState<EstimateTransportPriceOutput | null>(null);

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<BookShipmentFormValues>({
    resolver: zodResolver(bookShipmentSchema),
    defaultValues: {
        origin: "",
        destination: "",
        cargoDescription: "",
        desiredPickupDate: new Date().toISOString().split('T')[0], // Default to today
        specialInstructions: "",
        contactPerson: "",
        contactPhone: "",
    }
  });

  const origin = watch("origin");
  const destination = watch("destination");
  const cargoDescription = watch("cargoDescription");
  const canEstimate = origin && destination && cargoDescription && origin.length >= 3 && destination.length >= 3 && cargoDescription.length >= 5;

  const handleGetEstimate = async () => {
    if (!canEstimate) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please fill in Origin, Destination, and Cargo Description to get a price estimate.",
      });
      return;
    }
    
    setIsEstimating(true);
    setPriceEstimate(null);
    try {
      const result = await estimateTransportPrice({ origin, destination, cargoDescription });
      setPriceEstimate(result);
      toast({
        title: "AI Price Estimate Ready!",
        description: "A price estimate has been generated below.",
      });
    } catch (error) {
      console.error("Error getting price estimate:", error);
      toast({
        variant: "destructive",
        title: "Estimation Error",
        description: error instanceof Error ? error.message : "Could not fetch price estimate.",
      });
    } finally {
      setIsEstimating(false);
    }
  };


  const onSubmit: SubmitHandler<BookShipmentFormValues> = (data) => {
    console.log("Shipment Booking Data:", data);
    toast({
      title: "Shipment Request Submitted!",
      description: "Your booking request has been received. Our team will contact you shortly. (This is a prototype confirmation)",
      duration: 7000,
    });
    reset(); // Reset form after submission
    setPriceEstimate(null); // Clear estimate
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/customer-portal">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Customer Portal
            </Link>
          </Button>
          <h1 className="text-3xl font-bold text-primary mt-4 flex items-center gap-2">
            <PlusCircle className="h-8 w-8" /> Book New Shipment
          </h1>
          <p className="text-muted-foreground">
            Fill in the details below to request transportation for your goods.
          </p>
        </div>
      </div>

      <Card className="max-w-3xl mx-auto">
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle>Shipment Details</CardTitle>
            <CardDescription>Please provide accurate information for a smooth booking process.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="origin" className="flex items-center gap-1.5 mb-1"><MapPin className="h-4 w-4 text-muted-foreground"/>Origin Address</Label>
                <Input id="origin" {...register("origin")} placeholder="e.g., 123 Industrial Area, Mumbai" />
                {errors.origin && <p className="text-destructive text-xs mt-1">{errors.origin.message}</p>}
              </div>
              <div>
                <Label htmlFor="destination" className="flex items-center gap-1.5 mb-1"><MapPin className="h-4 w-4 text-muted-foreground"/>Destination Address</Label>
                <Input id="destination" {...register("destination")} placeholder="e.g., 456 Commercial Hub, Delhi" />
                {errors.destination && <p className="text-destructive text-xs mt-1">{errors.destination.message}</p>}
              </div>
            </div>

            <div>
              <Label htmlFor="cargoDescription" className="flex items-center gap-1.5 mb-1"><Package className="h-4 w-4 text-muted-foreground"/>Cargo Description</Label>
              <Textarea id="cargoDescription" {...register("cargoDescription")} placeholder="e.g., Electronics, 20 boxes, approx 5 Tons" />
              {errors.cargoDescription && <p className="text-destructive text-xs mt-1">{errors.cargoDescription.message}</p>}
            </div>

            {/* AI Price Estimator Section */}
            <Card className="bg-muted/30 border-dashed">
                <CardContent className="pt-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex-grow">
                           <h3 className="font-semibold text-foreground flex items-center gap-2"><Sparkles className="h-5 w-5 text-accent"/> AI-Powered Price Estimator</h3>
                           <p className="text-sm text-muted-foreground mt-1">Get a fair market price estimate before you book.</p>
                        </div>
                        <Button type="button" variant="secondary" onClick={handleGetEstimate} disabled={!canEstimate || isEstimating} className="w-full sm:w-auto flex-shrink-0">
                           {isEstimating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                           {isEstimating ? 'Estimating...' : 'Get AI Price Estimate'}
                        </Button>
                    </div>
                     {priceEstimate && (
                      <div className="mt-4">
                        <Separator className="my-4"/>
                        <Alert>
                          <IndianRupee className="h-4 w-4" />
                          <AlertTitle className="font-bold text-lg text-primary">Estimated Price: {priceEstimate.priceRange}</AlertTitle>
                          <AlertDescription className="mt-2">
                             <span className="font-semibold">Justification:</span> {priceEstimate.justification}
                             <p className="text-xs text-muted-foreground mt-2 italic">Note: This is an AI-generated estimate. The final price may vary.</p>
                          </AlertDescription>
                        </Alert>
                      </div>
                    )}
                </CardContent>
            </Card>

            <Separator/>

            <div>
              <Label htmlFor="desiredPickupDate" className="flex items-center gap-1.5 mb-1"><CalendarDays className="h-4 w-4 text-muted-foreground"/>Desired Pickup Date</Label>
              <Input id="desiredPickupDate" type="date" {...register("desiredPickupDate")} />
              {errors.desiredPickupDate && <p className="text-destructive text-xs mt-1">{errors.desiredPickupDate.message}</p>}
            </div>

            <div>
              <Label htmlFor="specialInstructions" className="flex items-center gap-1.5 mb-1">Special Instructions (Optional)</Label>
              <Textarea id="specialInstructions" {...register("specialInstructions")} placeholder="e.g., Fragile items, handle with care. Call before arrival." />
            </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <Label htmlFor="contactPerson" className="mb-1">Contact Person</Label>
                    <Input id="contactPerson" {...register("contactPerson")} placeholder="e.g., Mr. Anil Sharma" />
                    {errors.contactPerson && <p className="text-destructive text-xs mt-1">{errors.contactPerson.message}</p>}
                </div>
                <div>
                    <Label htmlFor="contactPhone" className="mb-1">Contact Phone</Label>
                    <Input id="contactPhone" type="tel" {...register("contactPhone")} placeholder="e.g., +919876543210" />
                    {errors.contactPhone && <p className="text-destructive text-xs mt-1">{errors.contactPhone.message}</p>}
                </div>
            </div>

          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full md:w-auto">
              <Send className="mr-2 h-4 w-4" /> Submit Booking Request
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
