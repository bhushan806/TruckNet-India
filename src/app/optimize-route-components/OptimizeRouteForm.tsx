
// src/app/optimize-route-components/OptimizeRouteForm.tsx
"use client";

import type { OptimizeRouteInput, OptimizeRouteOutput } from "@/ai/flows/optimize-route";
import { optimizeRoute } from "@/ai/flows/optimize-route";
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
// import { Textarea } from "@/components/ui/textarea"; // No longer direct input for traffic/weather
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Sparkles, Truck, CircleDollarSign } from "lucide-react";


const OptimizeRouteFormSchema = z.object({
  origin: z.string().min(3, { message: "Origin must be at least 3 characters." }),
  destination: z.string().min(3, { message: "Destination must be at least 3 characters." }),
  truckloadWeightTons: z.coerce.number().positive({ message: "Truckload weight must be a positive number." }),
  // Removed currentTrafficConditions & weatherConditions as direct inputs
  vehicleType: z.string().optional(),
  avoidTolls: z.boolean().default(false).optional(),
});

type OptimizeRouteFormValues = z.infer<typeof OptimizeRouteFormSchema>;

interface OptimizeRouteFormProps {
  onRouteOptimized: (data: OptimizeRouteOutput) => void;
  setIsLoading: (loading: boolean) => void;
  isLoading: boolean;
}

export function OptimizeRouteForm({ onRouteOptimized, setIsLoading, isLoading }: OptimizeRouteFormProps) {
  const { toast } = useToast();
  const form = useForm<OptimizeRouteFormValues>({
    resolver: zodResolver(OptimizeRouteFormSchema),
    defaultValues: {
      origin: "",
      destination: "",
      truckloadWeightTons: 10, 
      vehicleType: "Standard 18-wheeler",
      avoidTolls: false,
    },
  });

  async function onSubmit(data: OptimizeRouteFormValues) {
    setIsLoading(true);
    try {
      const inputForAI: OptimizeRouteInput = {
        ...data,
        vehicleType: data.vehicleType || undefined, 
        avoidTolls: data.avoidTolls || false,
      };
      const result = await optimizeRoute(inputForAI); 
      onRouteOptimized(result);
      toast({
        title: "Suggestion Ready!",
        description: "The AI assistant has generated a route suggestion.",
      });
    } catch (error: any) {
      console.error("Error getting suggestion from AI assistant:", error);
      toast({
        variant: "destructive",
        title: "Error Getting Suggestion",
        description: error.message || "An unexpected error occurred. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-2xl shadow-2xl">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center text-primary flex items-center justify-center gap-2">
          <Sparkles className="h-7 w-7" /> AI Route Optimizer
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
                      <Input placeholder="e.g., Mumbai Port" {...field} />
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
                      <Input placeholder="e.g., Delhi Warehouse" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="truckloadWeightTons"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Truckload Weight (tons)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 15" {...field} />
                    </FormControl>
                    <FormDescription>Total weight of the cargo.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="vehicleType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1.5">
                      <Truck className="h-4 w-4 text-muted-foreground" />
                      Vehicle Type (Optional)
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Refrigerated Van" {...field} />
                    </FormControl>
                    <FormDescription>Specify if route depends on vehicle capabilities.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {/* Removed Textarea for traffic and weather - AI will use a tool now */}
             <FormField
                control={form.control}
                name="avoidTolls"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4 shadow-sm bg-input/50">
                     <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="flex items-center gap-1.5">
                       <CircleDollarSign className="h-4 w-4 text-muted-foreground"/>
                        Avoid Toll Roads
                      </FormLabel>
                      <FormDescription>
                        Prioritize routes that minimize or exclude toll roads.
                      </FormDescription>
                    </div>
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
                  Consulting AI Assistant...
                </>
              ) : (
                "Get Optimized Route from AI"
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
