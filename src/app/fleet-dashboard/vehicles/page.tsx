// src/app/fleet-dashboard/vehicles/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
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
// import { Label } from "@/components/ui/label"; // Radix Label not needed if using FormLabel
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm, SubmitHandler, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"; // Import Form and other context-dependent components

const VEHICLES_STORAGE_KEY = "truckNetFleetVehicles";

type VehicleStatus = "Active" | "Maintenance" | "Idle" | "Sold";

interface Vehicle {
  id: string;
  model: string;
  type: string;
  status: VehicleStatus;
  assignedDriverName: string; 
  lastService: string;
}

const initialSampleVehicles: Vehicle[] = [
  { id: "TN-001", model: "BharatBenz 5528TT", type: "18-Wheeler", status: "Active", assignedDriverName: "Ramesh Kumar", lastService: "2024-05-15" },
  { id: "TN-002", model: "Tata Signa 4825.TK", type: "Tipper", status: "Active", assignedDriverName: "Suresh Singh", lastService: "2024-06-01" },
  { id: "TN-003", model: "Ashok Leyland Ecomet", type: "16-Ton Rigid", status: "Maintenance", assignedDriverName: "N/A", lastService: "2024-07-20" },
  { id: "TN-004", model: "Mahindra Blazo X 28", type: "18-Wheeler", status: "Idle", assignedDriverName: "N/A", lastService: "2024-04-10" },
  { id: "TN-005", model: "Eicher Pro 3015", type: "14-Ton Rigid", status: "Active", assignedDriverName: "Amit Patel", lastService: "2024-07-05" },
];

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

  const form = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleFormSchema),
    defaultValues: {
      model: "",
      type: "",
      status: "Active",
      assignedDriverName: "",
      lastService: new Date().toISOString().split('T')[0],
    }
  });

  useEffect(() => {
    setIsLoading(true);
    try {
        const storedVehicles = localStorage.getItem(VEHICLES_STORAGE_KEY);
        if (storedVehicles) {
            setVehicles(JSON.parse(storedVehicles));
        } else {
            setVehicles(initialSampleVehicles);
            localStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(initialSampleVehicles));
        }
    } catch (error) {
        console.error("Error accessing localStorage for vehicles:", error);
        setVehicles(initialSampleVehicles); // Fallback
        toast({
            variant: "destructive",
            title: "Storage Error",
            description: "Could not load vehicle data from local storage. Displaying sample data."
        });
    }
    setIsLoading(false);
  }, [toast]);

  const handleActionClick = (action: string, vehicleId: string) => {
    toast({
      title: `${action} Vehicle`,
      description: `The '${action.toLowerCase()}' functionality for vehicle ${vehicleId} is coming soon!`,
    });
  };

  const onAddVehicleSubmit: SubmitHandler<VehicleFormValues> = (data) => {
    const newVehicle: Vehicle = {
      id: `TRK${Date.now()}`,
      ...data,
      status: data.status as VehicleStatus,
      assignedDriverName: data.assignedDriverName || "N/A",
    };
    const updatedVehicles = [...vehicles, newVehicle];
    setVehicles(updatedVehicles);
    localStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(updatedVehicles));
    toast({
      title: "Vehicle Added!",
      description: `${data.model} has been successfully added to the fleet.`,
    });
    form.reset();
    setIsAddVehicleDialogOpen(false);
  };
  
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
            <Button onClick={() => setIsAddVehicleDialogOpen(true)}>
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
                    name="model"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vehicle Model</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., BharatBenz 5528TT" {...field} />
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
                          <Input placeholder="e.g., 18-Wheeler" {...field} />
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
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                          <Input placeholder="e.g., Ramesh Kumar" {...field} />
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
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <DialogFooter className="mt-4 pt-4 border-t">
                   <DialogClose asChild>
                      <Button type="button" variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button type="submit">Add Vehicle</Button>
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
                <TableHead>Vehicle ID</TableHead>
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
                  <TableCell className="font-medium">{vehicle.id}</TableCell>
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
                    <Button variant="ghost" size="icon" onClick={() => handleActionClick("View Details for", vehicle.id)} title="View Details">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleActionClick("Edit", vehicle.id)} title="Edit Vehicle">
                      <Edit3 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {vehicles.length === 0 && (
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
