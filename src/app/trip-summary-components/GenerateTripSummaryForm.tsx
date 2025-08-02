
// src/app/trip-summary-components/GenerateTripSummaryForm.tsx
"use client";

import type { GenerateTripSummaryInput, GenerateTripSummaryOutput } from "@/ai/flows/generate-trip-summary-flow";
import { generateTripSummary } from "@/ai/flows/generate-trip-summary-flow";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import React from "react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, FileText } from "lucide-react";

const GenerateTripSummaryFormSchema = z.object({
  origin: z.string().min(3, { message: "Origin must be at least 3 characters." }),
  destination: z.string().min(3, { message: "Destination must be at least 3 characters." }),
  driverName: z.string().min(2, { message: "Driver name is required." }),
  truckId: z.string().min(3, { message: "Truck ID is required." }),
  cargoDescription: z.string().min(5, { message: "Cargo description must be at least 5 characters." }),
  tripStartDate: z.string().min(10, {message: "Enter a valid start date and time."}), // Basic check, consider date picker
  tripEndDate: z.string().min(10, {message: "Enter a valid end date and time."}), // Basic check, consider date picker
  distanceKm: z.coerce.number().positive({ message: "Distance must be a positive number." }),
  significantEvents: z.string().optional(),
});

type GenerateTripSummaryFormValues = z.infer<typeof GenerateTripSummaryFormSchema>;

interface GenerateTripSummaryFormProps {
  onSummaryGenerated: (data: GenerateTripSummaryOutput) => void;
  setIsLoading: (loading: boolean) => void;
  isLoading: boolean;
}

export function GenerateTripSummaryForm({ onSummaryGenerated, setIsLoading, isLoading }: GenerateTripSummaryFormProps) {
  const { toast } = useToast();
  const form = useForm<GenerateTripSummaryFormValues>({
    resolver: zodResolver(GenerateTripSummaryFormSchema),
    defaultValues: {
      origin: "",
      destination: "",
      driverName: "",
      truckId: "",
      cargoDescription: "",
      tripStartDate: new Date().toISOString().slice(0,16), // Default to now
      tripEndDate: new Date(Date.now() + 8*60*60*1000).toISOString().slice(0,16), // Default to 8 hours from now
      distanceKm: 100,
      significantEvents: "",
    },
  });

  async function onSubmit(data: GenerateTripSummaryFormValues) {
    setIsLoading(true);
    try {
      const result = await generateTripSummary(data);
      onSummaryGenerated(result);
      toast({
        title: "Summary Generated!",
        description: "The AI assistant has created a trip summary.",
      });
    } catch (error) {
      console.error("Error generating trip summary:", error);
      toast({
        variant: "destructive",
        title: "Error Generating Summary",
        description: error instanceof Error ? error.message : "An unexpected error occurred. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-2xl shadow-2xl">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center text-primary flex items-center justify-center gap-2">
          <FileText className="h-7 w-7" /> Generate Trip Summary
        </CardTitle>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="origin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Origin</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Mumbai Warehouse" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="destination"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Destination</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Delhi Distribution Center" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="driverName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Driver Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Ramesh Kumar" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="truckId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Truck ID</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., TN-007" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="cargoDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cargo Description</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Electronics, 15 tons" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="tripStartDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Trip Start Date & Time</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="tripEndDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Trip End Date & Time</FormLabel>
                      <FormControl>
                         <Input type="datetime-local" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>
            <div className="grid grid-cols-1">
              <FormField
                control={form.control}
                name="distanceKm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Distance (km)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 1500" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="significantEvents"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Significant Events/Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Heavy rain delay near Jaipur, minor tire issue resolved."
                      className="resize-y min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Summary...
                </>
              ) : (
                "Generate Trip Summary with AI"
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
