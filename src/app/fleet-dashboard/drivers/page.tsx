// src/app/fleet-dashboard/drivers/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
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
import { Label } from "@/components/ui/label"; // This is Radix Label
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm, SubmitHandler, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"; // Import Form and other context-dependent components

const DRIVERS_STORAGE_KEY = "truckNetFleetDrivers";

type DriverStatus = "Active" | "On Leave" | "Inactive";

interface Driver {
  id: string;
  name: string;
  licenceId: string;
  contact: string;
  status: DriverStatus;
  assignedTruck: string;
}

const initialSampleDrivers: Driver[] = [
  { id: "DRV001", name: "Ramesh Kumar", licenceId: "MH1420230012345", contact: "+919876543210", status: "Active", assignedTruck: "TN-001" },
  { id: "DRV002", name: "Suresh Singh", licenceId: "DL0120220054321", contact: "+919123456789", status: "Active", assignedTruck: "TN-002" },
  { id: "DRV003", name: "Amit Patel", licenceId: "GJ0520210098765", contact: "+919988776655", status: "On Leave", assignedTruck: "TN-003" },
  { id: "DRV004", name: "Vijay Sharma", licenceId: "RJ1420200011223", contact: "+919000011111", status: "Active", assignedTruck: "TN-004" },
  { id: "DRV005", name: "Anil Yadav", licenceId: "KA0320190033445", contact: "+919555544444", status: "Inactive", assignedTruck: "N/A" },
];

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

  useEffect(() => {
    setIsLoading(true);
    try {
      const storedDrivers = localStorage.getItem(DRIVERS_STORAGE_KEY);
      if (storedDrivers) {
        setDrivers(JSON.parse(storedDrivers));
      } else {
        setDrivers(initialSampleDrivers);
        localStorage.setItem(DRIVERS_STORAGE_KEY, JSON.stringify(initialSampleDrivers));
      }
    } catch (error) {
        console.error("Error accessing localStorage for drivers:", error);
        setDrivers(initialSampleDrivers); // Fallback to sample data
        toast({
            variant: "destructive",
            title: "Storage Error",
            description: "Could not load driver data from local storage. Displaying sample data."
        });
    }
    setIsLoading(false);
  }, [toast]);

  const handleActionClick = (action: string, driverName: string) => {
    toast({
      title: `${action} Driver`,
      description: `The '${action.toLowerCase()}' functionality for ${driverName} is coming soon!`,
    });
  };

  const onAddDriverSubmit: SubmitHandler<DriverFormValues> = (data) => {
    const newDriver: Driver = {
      id: `DRV${Date.now()}`,
      ...data,
      status: data.status as DriverStatus, 
      assignedTruck: data.assignedTruck || "N/A",
    };
    const updatedDrivers = [...drivers, newDriver];
    setDrivers(updatedDrivers);
    localStorage.setItem(DRIVERS_STORAGE_KEY, JSON.stringify(updatedDrivers));
    toast({
      title: "Driver Added!",
      description: `${data.name} has been successfully added to the roster.`,
    });
    form.reset();
    setIsAddDriverDialogOpen(false);
  };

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
            <Button onClick={() => setIsAddDriverDialogOpen(true)}>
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
                          <Input placeholder="e.g., Rajesh Kumar" {...field} />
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
                          <Input placeholder="e.g., MH1220200012345" {...field} />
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
                          <Input placeholder="e.g., +919876543210" {...field} />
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
                      <Button type="button" variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button type="submit">Add Driver</Button>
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
                  <TableCell className="font-medium">{driver.id}</TableCell>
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
              {drivers.length === 0 && (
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
