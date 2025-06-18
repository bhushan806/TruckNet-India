
// src/app/fleet-dashboard/vehicles/page.tsx
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, PlusCircle, Eye, Edit3, Truck as TruckIcon, Loader2 } from "lucide-react";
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

type VehicleStatus = "Active" | "Maintenance" | "Idle" | "Sold";

export interface Vehicle {
  id?: string; // Firestore will generate this
  vehiclePlate: string; // Changed from id to vehiclePlate for user-facing ID
  model: string;
  type: string;
  status: VehicleStatus;
  assignedDriverName: string; 
  lastService: string; // YYYY-MM-DD
  createdAt?: Timestamp | Date;
  currentLat?: number;
  currentLng?: number;
  lastLocationUpdate?: Timestamp | Date;
}

const getStatusBadgeVariant = (status: VehicleStatus) => {
  switch (status) {
    case "Active": return "bg-green-100 text-green-700";
    case "Maintenance": return "bg-yellow-100 text-yellow-700";
    case "Idle": return "bg-blue-100 text-blue-700";
    case "Sold": return "bg-gray-100 text-gray-700";
    default: return "bg-secondary text-secondary-foreground";
  }
};

const vehicleFormSchema = z.object({
  vehiclePlate: z.string().min(3, "Vehicle Plate/ID must be at least 3 characters"),
  model: z.string().min(3, "Model must be at least 3 characters"),
  type: z.string().min(3, "Type must be at least 3 characters"),
  status: z.enum(["Active", "Maintenance", "Idle", "Sold"]),
  assignedDriverName: z.string().optional(),
  lastService: z.string().refine((val) => !isNaN(Date.parse(val)) && val.length > 0, {
    message: "Valid service date is required (YYYY-MM-DD)",
  }),
});

type VehicleFormValues = z.infer<typeof vehicleFormSchema>;

export default function ManageVehiclesPage() {
  const { toast } = useToast();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isAddVehicleDialogOpen, setIsAddVehicleDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { userProfile } = useAuth();


  const form = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleFormSchema),
    defaultValues: {
      vehiclePlate: "",
      model: "",
      type: "",
      status: "Active",
      assignedDriverName: "",
      lastService: new Date().toISOString().split('T')[0],
    }
  });

  const fetchVehicles = useCallback(async () => {
    if (!isFirebaseEffectivelyEnabled || !firestoreDb) {
        toast({ variant: "destructive", title: "Service Unavailable", description: "Cannot fetch vehicles. Database service is not configured."});
        setIsLoading(false);
        return;
    }
    setIsLoading(true);
    try {
      const vehiclesCollection = collection(firestoreDb, 'vehicles');
      const q = query(vehiclesCollection, orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const fetchedVehicles: Vehicle[] = [];
      querySnapshot.forEach((doc) => {
        fetchedVehicles.push({ id: doc.id, ...doc.data() } as Vehicle);
      });
      setVehicles(fetchedVehicles);
    } catch (error) {
      console.error("Error fetching vehicles:", error);
      toast({ variant: "destructive", title: "Fetch Error", description: "Could not fetch vehicles list." });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);


  const handleActionClick = (action: string, vehicleId: string) => {
    toast({
      title: `${action} Vehicle`,
      description: `The '${action.toLowerCase()}' functionality for vehicle ${vehicleId} is coming soon!`,
    });
  };

  const onAddVehicleSubmit: SubmitHandler<VehicleFormValues> = async (data) => {
     if (!isFirebaseEffectivelyEnabled || !firestoreDb) {
        toast({ variant: "destructive", title: "Service Unavailable", description: "Cannot add vehicle. Database service is not configured."});
        return;
    }
    setIsSubmitting(true);
    try {
      const newVehicleData: Omit<Vehicle, 'id'> = {
        ...data,
        status: data.status as VehicleStatus,
        assignedDriverName: data.assignedDriverName || "N/A",
        createdAt: serverTimestamp() as Timestamp,
        // Default location for new vehicles, can be updated later
        currentLat: 20.5937, // Approx center of India
        currentLng: 78.9629,
        lastLocationUpdate: serverTimestamp() as Timestamp,
      };
      const docRef = await addDoc(collection(firestoreDb, 'vehicles'), newVehicleData);
      setVehicles(prevVehicles => [{ id: docRef.id, ...newVehicleData, createdAt: new Date() }, ...prevVehicles]);
      toast({
        title: "Vehicle Added!",
        description: `${data.model} (${data.vehiclePlate}) has been successfully added to the fleet.`,
      });
      form.reset();
      setIsAddVehicleDialogOpen(false);
    } catch (error) {
        console.error("Error adding vehicle:", error);
        toast({ variant: "destructive", title: "Error Adding Vehicle", description: "Could not add vehicle to the database." });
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
        <p className="mt-4 text-muted-foreground">Loading vehicle data...</p>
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
            <TruckIcon className="h-8 w-8" /> Manage Vehicles
          </h1>
          <p className="text-muted-foreground">
            View, add, edit, and manage all vehicles in your fleet.
          </p>
        </div>
        <Dialog open={isAddVehicleDialogOpen} onOpenChange={setIsAddVehicleDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { form.reset(); setIsAddVehicleDialogOpen(true); }}>
              <PlusCircle className="mr-2 h-5 w-5" /> Add New Vehicle
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
              <DialogTitle>Add New Vehicle</DialogTitle>
              <DialogDescription>
                Fill in the details for the new vehicle.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onAddVehicleSubmit)}>
                <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
                  <FormField
                    control={form.control}
                    name="vehiclePlate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vehicle Plate / ID</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., MH-01-AB-1234" {...field} disabled={isSubmitting} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="model"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vehicle Model</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., BharatBenz 5528TT" {...field} disabled={isSubmitting} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vehicle Type</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 18-Wheeler" {...field} disabled={isSubmitting} />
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
                              <SelectValue placeholder="Select vehicle status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Active">Active</SelectItem>
                            <SelectItem value="Maintenance">Maintenance</SelectItem>
                            <SelectItem value="Idle">Idle</SelectItem>
                            <SelectItem value="Sold">Sold</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="assignedDriverName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Assigned Driver Name (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Ramesh Kumar or N/A" {...field} value={field.value || ""} disabled={isSubmitting} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastService"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Last Service Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} disabled={isSubmitting} />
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
                    Add Vehicle
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Vehicle Fleet Overview</CardTitle>
          <CardDescription>
            A complete list of all vehicles registered in your fleet. ({vehicles.length} vehicles)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vehicle Plate/ID</TableHead>
                <TableHead>Model</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Current Driver</TableHead>
                <TableHead>Last Service Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vehicles.map((vehicle) => (
                <TableRow key={vehicle.id}>
                  <TableCell className="font-medium">{vehicle.vehiclePlate}</TableCell>
                  <TableCell>{vehicle.model}</TableCell>
                  <TableCell>{vehicle.type}</TableCell>
                  <TableCell>
                     <Badge 
                        variant="outline" 
                        className={`px-2 py-1 text-xs font-semibold rounded-full border-0 ${getStatusBadgeVariant(vehicle.status as VehicleStatus)}`}
                      >
                      {vehicle.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{vehicle.assignedDriverName}</TableCell>
                  <TableCell>{vehicle.lastService}</TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="icon" onClick={() => handleActionClick("View Details for", vehicle.vehiclePlate)} title="View Details">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleActionClick("Edit", vehicle.vehiclePlate)} title="Edit Vehicle">
                      <Edit3 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {vehicles.length === 0 && !isLoading && (
                <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                        No vehicles found. Click "Add New Vehicle" to get started.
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
