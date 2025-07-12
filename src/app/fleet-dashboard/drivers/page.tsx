// src/app/fleet-dashboard/drivers/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserPlus, Edit3, Eye, ArrowLeft, Loader2, AlertTriangle } from "lucide-react";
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

const DRIVERS_STORAGE_KEY = "truckNetFleetDrivers";

type DriverStatus = "Active" | "On Leave" | "Inactive";

export interface Driver {
  id: string; // Using a unique string for local state
  name: string;
  licenceId: string;
  contact: string;
  status: DriverStatus;
  assignedTruck: string;
}

const sampleDrivers: Driver[] = [
  { id: "DRV1", name: 'Ramesh Kumar', licenceId: 'MH1220200012345', contact: '+919876543210', status: 'Active', assignedTruck: 'TN-001' },
  { id: "DRV2", name: 'Suresh Singh', licenceId: 'DL0420190054321', contact: '+919123456789', status: 'Active', assignedTruck: 'TN-002' },
  { id: "DRV3", name: 'Anil Yadav', licenceId: 'UP1420180098765', contact: '+919988776655', status: 'On Leave', assignedTruck: 'TN-003' },
];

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

export default function ManageDriversPage() {
  const { toast } = useToast();
  const [isAddDriverDialogOpen, setIsAddDriverDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { currentUser } = useAuth();
  const [drivers, setDrivers] = useState<Driver[]>([]);

  useEffect(() => {
    setIsLoading(true);
    try {
      const storedDrivers = localStorage.getItem(DRIVERS_STORAGE_KEY);
      if (storedDrivers) {
        setDrivers(JSON.parse(storedDrivers));
      } else {
        setDrivers(sampleDrivers);
        localStorage.setItem(DRIVERS_STORAGE_KEY, JSON.stringify(sampleDrivers));
      }
    } catch (error) {
        console.error("Error loading drivers from localStorage:", error);
        setDrivers(sampleDrivers); // Fallback to sample data
    }
    setIsLoading(false);
  }, []);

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

  const onAddDriverSubmit: SubmitHandler<DriverFormValues> = async (data) => {
    setIsSubmitting(true);
    const newDriver: Driver = {
        id: `DRV-${Date.now()}`,
        name: data.name,
        licenceId: data.licenceId,
        contact: data.contact,
        status: data.status,
        assignedTruck: data.assignedTruck || "N/A",
    };
    
    const updatedDrivers = [...drivers, newDriver];
    setDrivers(updatedDrivers);
    localStorage.setItem(DRIVERS_STORAGE_KEY, JSON.stringify(updatedDrivers));

    toast({
        title: "Driver Added!",
        description: `${data.name} has been successfully added.`,
    });

    form.reset();
    setIsAddDriverDialogOpen(false);
    setIsSubmitting(false);
  };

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
              <DialogTitle>Add New Driver Profile</DialogTitle>
              <DialogDescription>
                Fill in the details for the new driver. Data will be saved locally for this session.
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
                          <Input placeholder="e.g., TN-005" {...field} />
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
            A sample list of all drivers associated with your fleet. ({drivers.length} drivers)
          </CardDescription>
        </CardHeader>
        <CardContent>
           {isLoading && (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="mr-2 h-8 w-8 animate-spin" />
              <span>Loading drivers...</span>
            </div>
          )}
          {!isLoading && (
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
                     <span className={`px-2 py-1 text-xs font-semibold rounded-full border-0 ${getStatusBadgeVariant(driver.status)}`}>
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
                        No drivers found. Add one to get started.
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
