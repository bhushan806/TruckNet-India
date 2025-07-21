// src/app/ai-tools-components/FindMatchingLoadsForm.tsx
"use client";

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
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Search } from "lucide-react";
import { FindMatchingLoadsInput, FindMatchingLoadsOutput, findMatchingLoads } from "@/ai/flows/find-matching-loads-flow";

const FindMatchingLoadsFormSchema = z.object({
  truckId: z.string().min(3, { message: "Truck ID must be at least 3 characters." }),
  currentLocation: z.string().min(3, { message: "Location must be at least 3 characters." }),
  truckType: z.string().optional(),
  maxCapacityTons: z.coerce.number().positive({ message: "Capacity must be a positive number." }),
});

type FindMatchingLoadsFormValues = z.infer<typeof FindMatchingLoadsFormSchema>;

interface FindMatchingLoadsFormProps {
  onLoadsFound: (data: FindMatchingLoadsOutput) => void;
  setIsLoading: (loading: boolean) => void;
  isLoading: boolean;
}

export function FindMatchingLoadsForm({ onLoadsFound, setIsLoading, isLoading }: FindMatchingLoadsFormProps) {
  const { toast } = useToast();
  const form = useForm<FindMatchingLoadsFormValues>({
    resolver: zodResolver(FindMatchingLoadsFormSchema),
    defaultValues: {
      truckId: "TN-003",
      currentLocation: "Nagpur, MH",
      truckType: "Refrigerated",
      maxCapacityTons: 20,
    },
  });

  async function onSubmit(data: FindMatchingLoadsFormValues) {
    setIsLoading(true);
    try {
      const result = await findMatchingLoads(data);
      onLoadsFound(result);
      toast({
        title: "Load Matching Complete!",
        description: `Found ${result.matchedLoads.length} potential loads for truck ${data.truckId}.`,
      });
    } catch (error) {
      console.error("Error finding matching loads:", error);
      toast({
        variant: "destructive",
        title: "Error Finding Loads",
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
          <Search className="h-7 w-7" /> AI Load Matcher
        </CardTitle>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="truckId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Idle Truck ID</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., TN-003" {...field} />
                    </FormControl>
                     <FormDescription>The ID of the truck needing a load.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="currentLocation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Truck's Current Location</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Nagpur, MH" {...field} />
                    </FormControl>
                    <FormDescription>The city where the truck is.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="maxCapacityTons"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max Capacity (Tons)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 20" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="truckType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Truck Type / Capabilities</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Refrigerated, Flatbed" {...field} />
                    </FormControl>
                     <FormDescription>Mention special capabilities like "Refrigerated".</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Finding Matching Loads...
                </>
              ) : (
                "Find Loads with AI"
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
