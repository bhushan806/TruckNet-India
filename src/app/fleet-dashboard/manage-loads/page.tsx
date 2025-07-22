// src/app/fleet-dashboard/manage-loads/page.tsx
"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, Edit3, ArrowLeft, Loader2, AlertTriangle, Trash2, Package } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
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
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from '@/contexts/AuthContext';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { collection, addDoc, getDocs, doc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';

export interface Load {
  id: string; // Firestore document ID
  origin: string;
  destination: string;
  cargo: string;
  requirements: string;
  payout: string;
  contactPerson: string;
  contactPhone: string;
}

const loadFormSchema = z.object({
  origin: z.string().min(3, "Origin is required"),
  destination: z.string().min(3, "Destination is required"),
  cargo: z.string().min(5, "Cargo description is required"),
  requirements: z.string().min(3, "Truck requirements are needed"),
  payout: z.string().min(1, "Payout is required").regex(/^\d{1,3}(,\d{3})*(\.\d+)?$|^\d+(\.\d+)?$/, "Enter a valid price format (e.g., 45,000)"),
  contactPerson: z.string().min(2, "Contact person name is required"),
  contactPhone: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Valid phone number is required"),
});

type LoadFormValues = z.infer<typeof loadFormSchema>;

// --- Data Fetching and Mutations ---
const fetchLoads = async (): Promise<Load[]> => {
    if (!db) throw new Error("Firestore is not initialized.");
    const loadsCollection = collection(db, 'loads');
    const loadSnapshot = await getDocs(loadsCollection);
    const loadList = loadSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Load));
    return loadList;
};

const addLoad = async (newLoad: Omit<Load, 'id'>) => {
    if (!db) throw new Error("Firestore is not initialized.");
    const docRef = await addDoc(collection(db, 'loads'), newLoad);
    return { id: docRef.id, ...newLoad };
};

const deleteLoad = async (loadId: string) => {
    if (!db) throw new Error("Firestore is not initialized.");
    await deleteDoc(doc(db, "loads", loadId));
};

const TableSkeleton = () => (
    <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
    </div>
);

export default function ManageLoadsPage() {
  const { toast } = useToast();
  const [isAddLoadDialogOpen, setIsAddLoadDialogOpen] = useState(false);
  const { currentUser, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  // --- React Query Hooks ---
  const { data: loads, isLoading: isQueryLoading, isError, error } = useQuery<Load[], Error>({
      queryKey: ['loads'],
      queryFn: fetchLoads,
      enabled: !!currentUser,
  });

  const addLoadMutation = useMutation({
    mutationFn: addLoad,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['loads'] });
      toast({
        title: "Load Posted!",
        description: `The new load has been successfully posted.`,
      });
      setIsAddLoadDialogOpen(false);
      form.reset();
    },
    onError: (err: Error) => {
      toast({
        variant: "destructive",
        title: "Failed to Post Load",
        description: err.message || "An unexpected error occurred.",
      });
    },
  });

  const deleteLoadMutation = useMutation({
    mutationFn: deleteLoad,
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['loads'] });
        toast({ title: "Load Removed" });
    },
    onError: (err: Error) => {
        toast({ variant: "destructive", title: "Failed to Remove Load", description: err.message });
    }
  });

  const form = useForm<LoadFormValues>({
    resolver: zodResolver(loadFormSchema),
    defaultValues: {
      origin: "",
      destination: "",
      cargo: "",
      requirements: "Standard Dry Van",
      payout: "",
      contactPerson: "",
      contactPhone: "",
    }
  });

  const onAddLoadSubmit: SubmitHandler<LoadFormValues> = (data) => {
    addLoadMutation.mutate(data);
  };
  
  if (authLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Verifying user...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
        <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
            <p className="text-muted-foreground">Access denied. Please login.</p>
            <Button asChild variant="link" className="mt-4">
                <Link href="/login">Login</Link>
            </Button>
        </div>
    );
  }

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
            <Package className="h-8 w-8"/> Manage Available Loads
          </h1>
          <p className="text-muted-foreground">
            Post, view, and manage available shipping jobs for your drivers.
          </p>
        </div>
        <Dialog open={isAddLoadDialogOpen} onOpenChange={setIsAddLoadDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { form.reset(); setIsAddLoadDialogOpen(true); }}>
              <PlusCircle className="mr-2 h-5 w-5" /> Post New Load
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Post a New Load</DialogTitle>
              <DialogDescription>
                Fill in the details for the new shipping job.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onAddLoadSubmit)}>
                <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="origin" render={({ field }) => ( <FormItem><FormLabel>Origin</FormLabel><FormControl><Input placeholder="e.g., Pune, MH" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    <FormField control={form.control} name="destination" render={({ field }) => ( <FormItem><FormLabel>Destination</FormLabel><FormControl><Input placeholder="e.g., Bengaluru, KA" {...field} /></FormControl><FormMessage /></FormItem> )} />
                  </div>
                  <FormField control={form.control} name="cargo" render={({ field }) => ( <FormItem><FormLabel>Cargo Description</FormLabel><FormControl><Input placeholder="e.g., Auto Parts, 12 Tons" {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField control={form.control} name="requirements" render={({ field }) => ( <FormItem><FormLabel>Truck Requirements</FormLabel><FormControl><Input placeholder="e.g., Refrigerated" {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <FormField control={form.control} name="payout" render={({ field }) => ( <FormItem><FormLabel>Payout (₹)</FormLabel><FormControl><Input placeholder="e.g., 45,000" {...field} /></FormControl><FormMessage /></FormItem> )} />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="contactPerson" render={({ field }) => ( <FormItem><FormLabel>Contact Person</FormLabel><FormControl><Input placeholder="e.g., Ravi Sharma" {...field} /></FormControl><FormMessage /></FormItem> )} />
                    <FormField control={form.control} name="contactPhone" render={({ field }) => ( <FormItem><FormLabel>Contact Phone</FormLabel><FormControl><Input placeholder="e.g., +919876543210" {...field} /></FormControl><FormMessage /></FormItem> )} />
                  </div>
                </div>
                <DialogFooter className="mt-4 pt-4 border-t">
                  <DialogClose asChild><Button type="button" variant="outline" disabled={addLoadMutation.isPending}>Cancel</Button></DialogClose>
                  <Button type="submit" disabled={addLoadMutation.isPending}>
                    {addLoadMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Post Load
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Live Load Board</CardTitle>
          <CardDescription>
            A live list of all available loads from the database. ({loads?.length || 0} loads)
          </CardDescription>
        </CardHeader>
        <CardContent>
           {isQueryLoading && <TableSkeleton />}
          {isError && (
             <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Error Loading Loads</AlertTitle>
                <AlertDescription>{error.message}</AlertDescription>
            </Alert>
          )}
          {!isQueryLoading && !isError && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Origin</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>Cargo</TableHead>
                <TableHead>Requirements</TableHead>
                <TableHead>Payout (₹)</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loads?.map((load) => (
                <TableRow key={load.id}>
                  <TableCell>{load.origin}</TableCell>
                  <TableCell>{load.destination}</TableCell>
                  <TableCell>{load.cargo}</TableCell>
                  <TableCell>{load.requirements}</TableCell>
                  <TableCell>{load.payout}</TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="icon" onClick={() => toast({title: "Edit Load - Coming Soon!"})} title="Edit Load">
                      <Edit3 className="h-4 w-4" />
                    </Button>
                     <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => deleteLoadMutation.mutate(load.id)} title="Delete Load" disabled={deleteLoadMutation.isPending && deleteLoadMutation.variables === load.id}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {loads?.length === 0 && !isQueryLoading && (
                <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                        No loads found. Post one to get started.
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
