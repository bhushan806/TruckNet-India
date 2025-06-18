
// src/app/fleet-dashboard/drivers/page.tsx
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserPlus, Edit3, Eye, ArrowLeft, Loader2 } from "lucide-react";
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
import { db as firestoreDb, isFirebaseEffectivelyEnabled } from '@/lib/firebase';
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp, Timestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';

type DriverStatus = "Active" | "On Leave" | "Inactive";

export interface Driver {
  id?: string; // Firestore will generate this
  name: string;
  licenceId: string;
  contact: string;
  status: DriverStatus;
  assignedTruck: string;
  createdAt?: Timestamp | Date; // For Firestore serverTimestamp
  userId?: string; // Optional: if driver is also a system user
}

const driverFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  licenceId: z.string().min(5, "Licence ID must be at least 5 characters"),
  contact: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Valid phone number (e.g., +919876543210) is required"),
  status: z.enum(["Active", "On Leave", "Inactive"]),
  assignedTruck: z.string().optional(),
});

type DriverFormValues = z.infer<typeof driverFormSchema>;

export default function ManageDriversPage() {
  const { toast } = useToast();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isAddDriverDialogOpen, setIsAddDriverDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { userProfile } = useAuth();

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

  const fetchDrivers = useCallback(async () => {
    if (!isFirebaseEffectivelyEnabled || !firestoreDb) {
        toast({ variant: "destructive", title: "Service Unavailable", description: "Cannot fetch drivers. Database service is not configured."});
        setIsLoading(false);
        return;
    }
    setIsLoading(true);
    try {
      const driversCollection = collection(firestoreDb, 'drivers');
      const q = query(driversCollection, orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const fetchedDrivers: Driver[] = [];
      querySnapshot.forEach((doc) => {
        fetchedDrivers.push({ id: doc.id, ...doc.data() } as Driver);
      });
      setDrivers(fetchedDrivers);
    } catch (error) {
      console.error("Error fetching drivers:", error);
      toast({ variant: "destructive", title: "Fetch Error", description: "Could not fetch drivers list." });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers]);

  const handleActionClick = (action: string, driverName: string) => {
    toast({
      title: `${action} Driver`,
      description: `The '${action.toLowerCase()}' functionality for ${driverName} is coming soon!`,
    });
  };

  const onAddDriverSubmit: SubmitHandler<DriverFormValues> = async (data) => {
    if (!isFirebaseEffectivelyEnabled || !firestoreDb) {
        toast({ variant: "destructive", title: "Service Unavailable", description: "Cannot add driver. Database service is not configured."});
        return;
    }
    setIsSubmitting(true);
    try {
      const newDriverData: Omit<Driver, 'id'> = {
        ...data,
        status: data.status as DriverStatus, 
        assignedTruck: data.assignedTruck || "N/A",
        createdAt: serverTimestamp() as Timestamp, // Firestore server timestamp
      };
      const docRef = await addDoc(collection(firestoreDb, 'drivers'), newDriverData);
      setDrivers(prevDrivers => [{ id: docRef.id, ...newDriverData, createdAt: new Date() /* Approximate client date */ }, ...prevDrivers]);
      toast({
        title: "Driver Added!",
        description: `${data.name} has been successfully added to the roster.`,
      });
      form.reset();
      setIsAddDriverDialogOpen(false);
    } catch (error) {
      console.error("Error adding driver:", error);
      toast({ variant: "destructive", title: "Error Adding Driver", description: "Could not add driver to the database." });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (!userProfile || (userProfile.role !== 'admin' && userProfile.role !== 'operator')) {
    return (
        <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
            <p className="text-muted-foreground">Access denied. You do not have permission to view this page.</p>
            <Button asChild variant="link" className="mt-4">
                <Link href="/fleet-dashboard">Back to Dashboard</Link>
            </Button>
        </div>
    );
  }


  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading driver data...</p>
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
            View, add, edit, and manage all driver profiles in your fleet.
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
              <DialogTitle>Add New Driver</DialogTitle>
              <DialogDescription>
                Fill in the details for the new driver.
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
                          <Input placeholder="e.g., Rajesh Kumar" {...field} disabled={isSubmitting} />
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
                          <Input placeholder="e.g., MH1220200012345" {...field} disabled={isSubmitting} />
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
                          <Input placeholder="e.g., +919876543210" {...field} disabled={isSubmitting} />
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
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isSubmitting}>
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
                          <Input placeholder="e.g., TN-005" {...field} disabled={isSubmitting} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <DialogFooter className="mt-4 pt-4 border-t">
                  <DialogClose asChild>
                      <Button type="button" variant="outline" disabled={isSubmitting}>Cancel</Button>
                  </DialogClose>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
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
            A complete list of all drivers associated with your fleet. ({drivers.length} drivers)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Driver ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Licence ID</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned Truck</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {drivers.map((driver) => (
                <TableRow key={driver.id}>
                  <TableCell className="font-medium">{driver.id?.substring(0,8) || 'N/A'}</TableCell>
                  <TableCell>{driver.name}</TableCell>
                  <TableCell>{driver.licenceId}</TableCell>
                  <TableCell>{driver.contact}</TableCell>
                  <TableCell>
                     <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        driver.status === "Active" ? "bg-green-100 text-green-700" : 
                        driver.status === "On Leave" ? "bg-yellow-100 text-yellow-700" :
                        "bg-red-100 text-red-700"
                      }`}>
                      {driver.status}
                    </span>
                  </TableCell>
                  <TableCell>{driver.assignedTruck}</TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="icon" onClick={() => handleActionClick("View Details for", driver.name)} title="View Details">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleActionClick("Edit", driver.name)} title="Edit Driver">
                      <Edit3 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {drivers.length === 0 && !isLoading && (
                <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                        No drivers found. Click "Add New Driver" to get started.
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
