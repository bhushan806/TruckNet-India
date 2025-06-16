// src/app/customer-portal/order-history/page.tsx
"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, History, Package, Eye, Truck, ListFilter } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

type OrderStatus = "Delivered" | "In Transit" | "Processing" | "Cancelled" | "Pending Pickup";

interface Order {
  id: string;
  date: string;
  origin: string;
  destination: string;
  cargo: string;
  status: OrderStatus;
}

const sampleOrders: Order[] = [
  { id: "ORD-2024-06-150", date: "2024-06-20", origin: "Mumbai Port", destination: "Delhi Warehouse", cargo: "Electronics, 15 Tons", status: "Delivered" },
  { id: "ORD-2024-07-001", date: "2024-07-05", origin: "Chennai Factory", destination: "Kolkata Hub", cargo: "Textiles, 12 Tons", status: "In Transit" },
  { id: "ORD-2024-07-010", date: "2024-07-10", origin: "Pune Manufacturing", destination: "Bangalore Depot", cargo: "Auto Parts, 18 Tons", status: "Processing" },
  { id: "ORD-2024-05-080", date: "2024-05-12", origin: "Hyderabad SEZ", destination: "Ahmedabad Ind. Area", cargo: "Pharmaceuticals, 10 Tons", status: "Cancelled" },
  { id: "ORD-2024-07-015", date: "2024-07-15", origin: "Surat Textiles", destination: "Jaipur Market", cargo: "Garments, 8 Tons", status: "Pending Pickup" },
];

const getStatusBadgeVariant = (status: OrderStatus) => {
  switch (status) {
    case "Delivered":
      return "bg-green-100 text-green-700";
    case "In Transit":
      return "bg-blue-100 text-blue-700";
    case "Processing":
      return "bg-purple-100 text-purple-700";
    case "Cancelled":
      return "bg-red-100 text-red-700";
    case "Pending Pickup":
      return "bg-orange-100 text-orange-700";
    default:
      return "bg-secondary text-secondary-foreground";
  }
};

export default function OrderHistoryPage() {
  const { toast } = useToast();

  const handleViewOrderDetails = (orderId: string) => {
    toast({
      title: "View Order Details",
      description: `Viewing details for order ${orderId} - Feature coming soon!`,
    });
  };

  const handleTrackShipment = (orderId: string) => {
    toast({
      title: "Track Shipment",
      description: `Tracking shipment for order ${orderId} - Redirecting to map (Simulated).`,
    });
    // In a real app, you might redirect to a tracking page with map
  };

  return (
    <div className="space-y-8">
       <div className="flex items-center justify-between">
        <div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/customer-portal">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Customer Portal
            </Link>
          </Button>
          <h1 className="text-3xl font-bold text-primary mt-4 flex items-center gap-2">
            <History className="h-8 w-8" /> Order History
          </h1>
          <p className="text-muted-foreground">
            Review your past and current shipment orders.
          </p>
        </div>
        <Button variant="outline" onClick={() => toast({title: "Filter orders - Coming soon!"})}>
            <ListFilter className="mr-2 h-4 w-4" /> Filter Orders
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Orders</CardTitle>
          <CardDescription>
            A comprehensive list of all your placed orders.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Origin</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead className="flex items-center gap-1"><Package className="h-4 w-4"/>Cargo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sampleOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.id}</TableCell>
                  <TableCell>{order.date}</TableCell>
                  <TableCell>{order.origin}</TableCell>
                  <TableCell>{order.destination}</TableCell>
                  <TableCell>{order.cargo}</TableCell>
                  <TableCell>
                     <Badge 
                        variant="outline"
                        className={`px-2 py-1 text-xs font-semibold rounded-full border-0 ${getStatusBadgeVariant(order.status)}`}
                      >
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="icon" onClick={() => handleTrackShipment(order.id)} title="Track Shipment">
                      <Truck className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleViewOrderDetails(order.id)} title="View Order Details">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {sampleOrders.length === 0 && (
                 <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                        No orders found.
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
