// src/app/customer-portal/invoices/page.tsx
"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, FileText, Download, ListFilter, CalendarClock, IndianRupee } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

type InvoiceStatus = "Paid" | "Pending" | "Overdue";

interface Invoice {
  id: string;
  issueDate: string;
  dueDate: string;
  description: string;
  amount: string;
  status: InvoiceStatus;
}

const sampleInvoices: Invoice[] = [
  { id: "INV-2024-07-001", issueDate: "2024-07-01", dueDate: "2024-07-30", description: "Shipment MUM-DEL-0620", amount: "₹45,000", status: "Pending" },
  { id: "INV-2024-06-015", issueDate: "2024-06-10", dueDate: "2024-07-10", description: "Shipment CHE-KOL-0515", amount: "₹32,500", status: "Paid" },
  { id: "INV-2024-05-022", issueDate: "2024-05-15", dueDate: "2024-06-15", description: "Monthly Service Retainer", amount: "₹75,000", status: "Paid" },
  { id: "INV-2024-04-030", issueDate: "2024-04-20", dueDate: "2024-05-20", description: "Shipment BLR-HYD-0401", amount: "₹28,000", status: "Overdue" },
];

const getStatusBadgeVariant = (status: InvoiceStatus) => {
  switch (status) {
    case "Paid":
      return "bg-green-100 text-green-700";
    case "Pending":
      return "bg-yellow-100 text-yellow-700";
    case "Overdue":
      return "bg-red-100 text-red-700";
    default:
      return "bg-secondary text-secondary-foreground";
  }
};

export default function ManageInvoicesPage() {
  const { toast } = useToast();

  const handleDownloadInvoice = (invoiceId: string) => {
    toast({
      title: "Download Invoice",
      description: `Downloading PDF for invoice ${invoiceId} - Feature coming soon!`,
    });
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
            <FileText className="h-8 w-8" /> Manage Invoices
          </h1>
          <p className="text-muted-foreground">
            View, track, and download your invoices.
          </p>
        </div>
        <Button variant="outline" onClick={() => toast({title: "Filter invoices - Coming soon!"})}>
            <ListFilter className="mr-2 h-4 w-4" /> Filter Invoices
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Invoices</CardTitle>
          <CardDescription>
            A comprehensive list of all your invoices.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice ID</TableHead>
                <TableHead className="flex items-center gap-1"><CalendarClock className="h-4 w-4"/>Issue Date</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="flex items-center gap-1"><IndianRupee className="h-4 w-4"/>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sampleInvoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">{invoice.id}</TableCell>
                  <TableCell>{invoice.issueDate}</TableCell>
                  <TableCell>{invoice.dueDate}</TableCell>
                  <TableCell>{invoice.description}</TableCell>
                  <TableCell className="font-semibold">{invoice.amount}</TableCell>
                  <TableCell>
                     <Badge 
                        variant="outline"
                        className={`px-2 py-1 text-xs font-semibold rounded-full border-0 ${getStatusBadgeVariant(invoice.status)}`}
                      >
                      {invoice.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleDownloadInvoice(invoice.id)} title="Download Invoice PDF">
                      <Download className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {sampleInvoices.length === 0 && (
                 <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                        No invoices found.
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
