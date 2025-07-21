// src/app/fleet-dashboard/vehicles/page.tsx
"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, PlusCircle, Eye, Edit3, Truck as TruckIcon, Loader2, AlertTriangle, Trash2 } from "lucide-react";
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
import { Skeleton } from '@/components/ui/skeleton';

type VehicleStatus = "Active" | "Maintenance" | "Idle" | "Sold";

export interface Vehicle {
  id: string; // Firestore document ID
  vehiclePlate: string;
  model: string;
  type: string;
  status: VehicleStatus;
  assignedDriverName: string;
  lastService: string; // YYYY-MM-DD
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

// --- Data Fetching and Mutations ---
const fetchVehicles = async (): Promise<Vehicle[]> => {
    if (!db) throw new Error("Firestore is not initialized.");
    const vehiclesCollection = collection(db, 'vehicles');
    const vehicleSnapshot = await getDocs(vehiclesCollection);
    const vehicleList = vehicleSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
    return vehicleList;
};

const addVehicle = async (newVehicle: Omit<Vehicle, 'id'>) => {
    if (!db) throw new Error("Firestore is not initialized.");
    const docRef = await addDoc(collection(db, 'vehicles'), newVehicle);
    return { id: docRef.id, ...newVehicle };
};

const deleteVehicle = async (vehicleId: string) => {
    if (!db) throw new Error("Firestore is not initialized.");
    await deleteDoc(doc(db, "vehicles", vehicleId));
};

const TableSkeleton = () => (
    <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
    </div>
);

export default function ManageVehiclesPage() {
  const { toast } = useToast();
  const [isAddVehicleDialogOpen, setIsAddVehicleDialogOpen] = useState(false);
  const { currentUser, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  const { data: vehicles, isLoading: isQueryLoading, isError, error } = useQuery<Vehicle[], Error>({
      queryKey: ['vehicles'],
      queryFn: fetchVehicles,
      enabled: !!currentUser,
  });

  const addVehicleMutation = useMutation({
    mutationFn: addVehicle,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
      toast({
        title: "Vehicle Added!",
        description: `The new vehicle has been successfully added to Firestore.`,
      });
      setIsAddVehicleDialogOpen(false);
      form.reset();
    },
    onError: (err: Error) => {
      toast({
        variant: "destructive",
        title: "Failed to Add Vehicle",
        description: err.message,
      });
    },
  });
  
  const deleteVehicleMutation = useMutation({
    mutationFn: deleteVehicle,
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['vehicles'] });
        toast({
            title: "Vehicle Removed",
            description: "The vehicle has been removed from the database."
        });
    },
    onError: (err: Error) => {
        toast({
            variant: "destructive",
            title: "Failed to Remove Vehicle",
            description: err.message,
        });
    }
  });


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

  const handleActionClick = (action: string, vehicleId: string) => {
    toast({
      title: `${action} Vehicle`,
      description: `The '${action.toLowerCase()}' functionality for vehicle ${vehicleId} is a placeholder.`,
    });
  };

  const onAddVehicleSubmit: SubmitHandler<VehicleFormValues> = (data) => {
    const newVehicle = {
      vehiclePlate: data.vehiclePlate,
      model: data.model,
      type: data.type,
      status: data.status,
      assignedDriverName: data.assignedDriverName || "N/A",
      lastService: data.lastService,
    };
    addVehicleMutation.mutate(newVehicle);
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
            <TruckIcon className="h-8 w-8" /> Manage Vehicles
          </h1>
          <p className="text-muted-foreground">
            View, add, and manage all vehicles in your fleet from the live database.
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
                Fill in the details for the new vehicle. This will be saved to Firestore.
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
                          <Input placeholder="e.g., MH-01-AB-1234" {...field} disabled={addVehicleMutation.isPending} />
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
                          <Input placeholder="e.g., BharatBenz 5528TT" {...field} disabled={addVehicleMutation.isPending} />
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
                          <Input placeholder="e.g., 18-Wheeler" {...field} disabled={addVehicleMutation.isPending} />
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
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={addVehicleMutation.isPending}>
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
                          <Input placeholder="e.g., Ramesh Kumar or N/A" {...field} value={field.value || ""} disabled={addVehicleMutation.isPending} />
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
                          <Input type="date" {...field} disabled={addVehicleMutation.isPending} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <DialogFooter className="mt-4 pt-4 border-t">
                   <DialogClose asChild>
                      <Button type="button" variant="outline" disabled={addVehicleMutation.isPending}>Cancel</Button>
                  </DialogClose>
                  <Button type="submit" disabled={addVehicleMutation.isPending}>
                    {addVehicleMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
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
            A live list of all vehicles registered in your fleet. ({vehicles?.length || 0} vehicles)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isQueryLoading && <TableSkeleton /> }
          {isError && (
             <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Error Loading Vehicles</AlertTitle>
                <AlertDescription>
                    {error.message || "Could not fetch vehicles from the database. Please check your connection and Firebase setup."}
                </AlertDescription>
            </Alert>
          )}
          {!isQueryLoading && !isError && (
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
                {vehicles?.map((vehicle) => (
                    <TableRow key={vehicle.id}>
                    <TableCell className="font-medium">{vehicle.vehiclePlate}</TableCell>
                    <TableCell>{vehicle.model}</TableCell>
                    <TableCell>{vehicle.type}</TableCell>
                    <TableCell>
                        <Badge
                            variant="outline"
                            className={`px-2 py-1 text-xs font-semibold rounded-full border-0 ${getStatusBadgeVariant(vehicle.status)}`}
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
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => deleteVehicleMutation.mutate(vehicle.id)} title="Delete Vehicle" disabled={deleteVehicleMutation.isPending && deleteVehicleMutation.variables === vehicle.id}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                    </TableCell>
                    </TableRow>
                ))}
                {vehicles?.length === 0 && !isQueryLoading && (
                    <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                            No vehicles found in the database. Add one to get started.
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
