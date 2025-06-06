// src/app/fleet-dashboard/drivers/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserPlus, Edit3, Eye, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

const sampleDrivers = [
  { id: "DRV001", name: "Ramesh Kumar", licenceId: "MH1420230012345", contact: "+91 9876543210", status: "Active", assignedTruck: "TN-001" },
  { id: "DRV002", name: "Suresh Singh", licenceId: "DL0120220054321", contact: "+91 9123456789", status: "Active", assignedTruck: "TN-002" },
  { id: "DRV003", name: "Amit Patel", licenceId: "GJ0520210098765", contact: "+91 9988776655", status: "On Leave", assignedTruck: "TN-003" },
  { id: "DRV004", name: "Vijay Sharma", licenceId: "RJ1420200011223", contact: "+91 9000011111", status: "Active", assignedTruck: "TN-004" },
  { id: "DRV005", name: "Anil Yadav", licenceId: "KA0320190033445", contact: "+91 9555544444", status: "Inactive", assignedTruck: "N/A" },
];

export default function ManageDriversPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    const currentUserString = localStorage.getItem('truckNetCurrentUser');
    if (!currentUserString) {
      router.push('/login');
      return;
    }
    try {
      const currentUser = JSON.parse(currentUserString);
      if (currentUser.role !== 'owner') {
        toast({ variant: "destructive", title: "Unauthorized Access", description: "You do not have access to this page." });
        router.push('/login'); 
      } else {
        setIsLoadingAuth(false);
      }
    } catch (error) {
      console.error("Error parsing current user from localStorage", error);
      router.push('/login'); 
    }
  }, [router, toast]);


  const handleActionClick = (action: string, driverName: string) => {
    toast({
      title: `${action} Driver`,
      description: `The '${action.toLowerCase()}' functionality for ${driverName} is coming soon!`,
    });
  };

  const handleAddNewDriver = () => {
     toast({
      title: "Add New Driver",
      description: "The 'Add New Driver' form/modal will be implemented soon!",
    });
  }

  if (isLoadingAuth) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading Driver Management...</p>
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
        <Button onClick={handleAddNewDriver}>
          <UserPlus className="mr-2 h-5 w-5" /> Add New Driver
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Driver Roster</CardTitle>
          <CardDescription>
            A complete list of all drivers associated with your fleet.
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
              {sampleDrivers.map((driver) => (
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
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="icon" onClick={() => handleActionClick("View Details for", driver.name)} title="View Details">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleActionClick("Edit", driver.name)} title="Edit Driver">
                      <Edit3 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
