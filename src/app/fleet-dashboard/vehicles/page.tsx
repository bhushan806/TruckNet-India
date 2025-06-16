
// src/app/fleet-dashboard/vehicles/page.tsx
"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, PlusCircle, Eye, Edit3, Truck } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

const sampleVehicles = [
  { id: "TN-001", model: "BharatBenz 5528TT", type: "18-Wheeler", status: "Active", driver: "Ramesh Kumar", lastService: "2024-05-15" },
  { id: "TN-002", model: "Tata Signa 4825.TK", type: "Tipper", status: "Active", driver: "Suresh Singh", lastService: "2024-06-01" },
  { id: "TN-003", model: "Ashok Leyland Ecomet", type: "16-Ton Rigid", status: "Maintenance", driver: "N/A", lastService: "2024-07-20" },
  { id: "TN-004", model: "Mahindra Blazo X 28", type: "18-Wheeler", status: "Idle", driver: "N/A", lastService: "2024-04-10" },
  { id: "TN-005", model: "Eicher Pro 3015", type: "14-Ton Rigid", status: "Active", driver: "Amit Patel", lastService: "2024-07-05" },
];

type VehicleStatus = "Active" | "Maintenance" | "Idle" | "Sold";

const getStatusBadgeVariant = (status: VehicleStatus) => {
  switch (status) {
    case "Active":
      return "bg-green-100 text-green-700";
    case "Maintenance":
      return "bg-yellow-100 text-yellow-700";
    case "Idle":
      return "bg-blue-100 text-blue-700";
    case "Sold":
      return "bg-gray-100 text-gray-700";
    default:
      return "bg-secondary text-secondary-foreground";
  }
};

export default function ManageVehiclesPage() {
  const { toast } = useToast();

  const handleActionClick = (action: string, vehicleId: string) => {
    toast({
      title: `${action} Vehicle`,
      description: `The '${action.toLowerCase()}' functionality for vehicle ${vehicleId} is coming soon!`,
    });
  };

  const handleAddNewVehicle = () => {
     toast({
      title: "Add New Vehicle",
      description: "The 'Add New Vehicle' form/modal will be implemented soon!",
    });
  };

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
            <Truck className="h-8 w-8" /> Manage Vehicles
          </h1>
          <p className="text-muted-foreground">
            View, add, edit, and manage all vehicles in your fleet.
          </p>
        </div>
        <Button onClick={handleAddNewVehicle}>
          <PlusCircle className="mr-2 h-5 w-5" /> Add New Vehicle
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Vehicle Fleet Overview</CardTitle>
          <CardDescription>
            A complete list of all vehicles registered in your fleet.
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
              {sampleVehicles.map((vehicle) => (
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
                  <TableCell>{vehicle.driver}</TableCell>
                  <TableCell>{vehicle.lastService}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="icon" onClick={() => handleActionClick("View Details for", vehicle.id)} title="View Details">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleActionClick("Edit", vehicle.id)} title="Edit Vehicle">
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
