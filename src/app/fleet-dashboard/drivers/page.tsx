
// src/app/fleet-dashboard/drivers/page.tsx
"use client";

import React, { useState } from 'react';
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
import { useAuth } from '@/contexts/AuthContext'; // For access control

type DriverStatus = "Active" | "On Leave" | "Inactive";

export interface Driver {
  id: string; // Using a simple ID for sample data
  name: string;
  licenceId: string;
  contact: string;
  status: DriverStatus;
  assignedTruck: string;
}

const sampleDrivers: Driver[] = [
  { id: "DRV001", name: "Rajesh Kumar", licenceId: "MH1220200012345", contact: "+919876543210", status: "Active", assignedTruck: "TN-001" },
  { id: "DRV002", name: "Suresh Patel", licenceId: "GJ0520190054321", contact: "+919123456780", status: "Active", assignedTruck: "TN-002" },
  { id: "DRV003", name: "Anil Sharma", licenceId: "DL0120180067890", contact: "+919988776655", status: "On Leave", assignedTruck: "N/A" },
  { id: "DRV004", name: "Vikram Singh", licenceId: "RJ1420210011223", contact: "+919001122334", status: "Inactive", assignedTruck: "N/A" },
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
  const [drivers, setDrivers] = useState<Driver[]>(sampleDrivers);
  const [isAddDriverDialogOpen, setIsAddDriverDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // For form submission simulation
  const { currentUser } = useAuth(); // Simplified access check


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
      title: `${action} Driver (Sample)`,
      description: `The '${action.toLowerCase()}' functionality for ${driverName} is a placeholder.`,
    });
  };

  const onAddDriverSubmit: SubmitHandler<DriverFormValues> = async (data) => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newDriver: Driver = {
      id: `DRV${String(Date.now()).slice(-4)}`, // Simple unique ID for sample
      ...data,
      status: data.status as DriverStatus,
      assignedTruck: data.assignedTruck || "N/A",
    };
    setDrivers(prevDrivers => [newDriver, ...prevDrivers]);
    toast({
      title: "Driver Added (Sample)!",
      description: `${data.name} has been added to the local list. (No database interaction in this reverted version)`,
    });
    form.reset();
    setIsAddDriverDialogOpen(false);
    setIsLoading(false);
  };

  if (!currentUser) { // Simplified access check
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
            View, add, edit, and manage all driver profiles in your fleet. (Sample Data)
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
              <DialogTitle>Add New Driver (Sample)</DialogTitle>
              <DialogDescription>
                Fill in the details for the new driver. Data is managed locally.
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
                          <Input placeholder="e.g., Rajesh Kumar" {...field} disabled={isLoading} />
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
                          <Input placeholder="e.g., MH1220200012345" {...field} disabled={isLoading} />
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
                          <Input placeholder="e.g., +919876543210" {...field} disabled={isLoading} />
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
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoading}>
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
                          <Input placeholder="e.g., TN-005" {...field} disabled={isLoading} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <DialogFooter className="mt-4 pt-4 border-t">
                  <DialogClose asChild>
                      <Button type="button" variant="outline" disabled={isLoading}>Cancel</Button>
                  </DialogClose>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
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
            A complete list of all drivers associated with your fleet. ({drivers.length} drivers - Sample Data)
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
                        No drivers found in sample data.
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
