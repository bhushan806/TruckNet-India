// src/app/fleet-dashboard/drivers/page.tsx
"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserPlus, Edit3, Eye, ArrowLeft, Loader2, AlertTriangle, Trash2 } from "lucide-react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from '@/contexts/AuthContext';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { collection, addDoc, getDocs, doc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

type DriverStatus = "Active" | "On Leave" | "Inactive";

export interface Driver {
  id: string; // Firestore document ID
  name: string;
  licenceId: string;
  contact: string;
  status: DriverStatus;
  assignedTruck: string;
}

const driverFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  licenceId: z.string().min(5, "Licence ID must be at least 5 characters"),
  contact: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Valid phone number (e.g., +919876543210) is required"),
  status: z.enum(["Active", "On Leave", "Inactive"]),
  assignedTruck: z.string().optional(),
});

type DriverFormValues = z.infer<typeof driverFormSchema>;

const getStatusBadgeVariant = (status: DriverStatus) => {
  switch (status) {
    case "Active": return "bg-green-100 text-green-700";
    case "On Leave": return "bg-yellow-100 text-yellow-700";
    case "Inactive": return "bg-red-100 text-red-700";
    default: return "bg-secondary text-secondary-foreground";
  }
};

// --- Data Fetching and Mutations ---
const fetchDrivers = async (): Promise<Driver[]> => {
    if (!db) throw new Error("Firestore is not initialized.");
    const driversCollection = collection(db, 'drivers');
    const driverSnapshot = await getDocs(driversCollection);
    const driverList = driverSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Driver));
    return driverList;
};

const addDriver = async (newDriver: Omit<Driver, 'id'>) => {
    if (!db) throw new Error("Firestore is not initialized.");
    const docRef = await addDoc(collection(db, 'drivers'), newDriver);
    return { id: docRef.id, ...newDriver };
};

const deleteDriver = async (driverId: string) => {
    if (!db) throw new Error("Firestore is not initialized.");
    await deleteDoc(doc(db, "drivers", driverId));
};

const TableSkeleton = () => (
    <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
    </div>
);


export default function ManageDriversPage() {
  const { toast } = useToast();
  const [isAddDriverDialogOpen, setIsAddDriverDialogOpen] = useState(false);
  const { currentUser, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  // --- React Query Hooks ---
  const { data: drivers, isLoading: isQueryLoading, isError, error } = useQuery<Driver[], Error>({
      queryKey: ['drivers'],
      queryFn: fetchDrivers,
      enabled: !!currentUser, // Only fetch if user is logged in
  });

  const addDriverMutation = useMutation({
    mutationFn: addDriver,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['drivers'] });
      toast({
        title: "Driver Added!",
        description: `The new driver has been successfully added to the database.`,
      });
      setIsAddDriverDialogOpen(false);
      form.reset();
    },
    onError: (err: Error) => {
      toast({
        variant: "destructive",
        title: "Failed to Add Driver",
        description: err.message || "An unexpected error occurred.",
      });
    },
  });

  const deleteDriverMutation = useMutation({
    mutationFn: deleteDriver,
    onSuccess: (data, driverId) => {
        queryClient.invalidateQueries({ queryKey: ['drivers'] });
        toast({
            title: "Driver Removed",
            description: `The driver has been removed from the database.`,
        });
    },
    onError: (err: Error) => {
        toast({
            variant: "destructive",
            title: "Failed to Remove Driver",
            description: err.message,
        });
    },
  });

  const form = useForm<DriverFormValues>({
    resolver: zodResolver(driverFormSchema),
    defaultValues: {
      name: "",
      licenceId: "",
      contact: "",
      status: "Active",
      assignedTruck: "",
    }
  });

  const handleActionClick = (action: string, driverName: string) => {
    toast({
      title: `${action} Driver`,
      description: `The '${action.toLowerCase()}' functionality for ${driverName} is a placeholder for a future update.`,
    });
  };

  const onAddDriverSubmit: SubmitHandler<DriverFormValues> = (data) => {
    const newDriver = {
        name: data.name,
        licenceId: data.licenceId,
        contact: data.contact,
        status: data.status,
        assignedTruck: data.assignedTruck || "N/A",
    };
    addDriverMutation.mutate(newDriver);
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
          <h1 className="text-3xl font-bold text-primary mt-4">Manage Drivers</h1>
          <p className="text-muted-foreground">
            View, add, edit, and manage all driver profiles in your fleet from the live database.
          </p>
        </div>
        <Dialog open={isAddDriverDialogOpen} onOpenChange={setIsAddDriverDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { form.reset(); setIsAddDriverDialogOpen(true); }}>
              <UserPlus className="mr-2 h-5 w-5" /> Add New Driver
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
              <DialogTitle>Add New Driver Profile</DialogTitle>
              <DialogDescription>
                Fill in the details for the new driver. Data will be saved to Firestore.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onAddDriverSubmit)}>
                <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Rajesh Kumar" {...field} disabled={addDriverMutation.isPending} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="licenceId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Licence ID</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., MH1220200012345" {...field} disabled={addDriverMutation.isPending} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="contact"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Number</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., +919876543210" {...field} disabled={addDriverMutation.isPending} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={addDriverMutation.isPending}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Active">Active</SelectItem>
                            <SelectItem value="On Leave">On Leave</SelectItem>
                            <SelectItem value="Inactive">Inactive</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="assignedTruck"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Assigned Truck ID (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., TN-005" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <DialogFooter className="mt-4 pt-4 border-t">
                  <DialogClose asChild>
                      <Button type="button" variant="outline" disabled={addDriverMutation.isPending}>Cancel</Button>
                  </DialogClose>
                  <Button type="submit" disabled={addDriverMutation.isPending}>
                    {addDriverMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Add Driver
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Driver Roster</CardTitle>
          <CardDescription>
            A live list of all drivers in your fleet from the database. ({drivers?.length || 0} drivers)
          </CardDescription>
        </CardHeader>
        <CardContent>
           {isQueryLoading && <TableSkeleton />}
          {isError && (
             <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Error Loading Drivers</AlertTitle>
                <AlertDescription>
                    {error.message || "Could not fetch drivers from the database. Please check your connection and Firebase setup."}
                </AlertDescription>
            </Alert>
          )}
          {!isQueryLoading && !isError && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Licence ID</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned Truck</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {drivers?.map((driver) => (
                <TableRow key={driver.id}>
                  <TableCell>{driver.name}</TableCell>
                  <TableCell>{driver.licenceId}</TableCell>
                  <TableCell>{driver.contact}</TableCell>
                  <TableCell>
                     <Badge 
                        variant="outline"
                        className={`px-2 py-1 text-xs font-semibold rounded-full border-0 ${getStatusBadgeVariant(driver.status)}`}
                      >
                      {driver.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{driver.assignedTruck}</TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="icon" onClick={() => handleActionClick("View Details for", driver.name)} title="View Details">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleActionClick("Edit", driver.name)} title="Edit Driver">
                      <Edit3 className="h-4 w-4" />
                    </Button>
                     <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => deleteDriverMutation.mutate(driver.id)} title="Delete Driver" disabled={deleteDriverMutation.isPending && deleteDriverMutation.variables === driver.id}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {drivers?.length === 0 && !isQueryLoading && (
                <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                        No drivers found in the database. Add one to get started.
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
