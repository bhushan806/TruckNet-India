
// src/app/fleet-dashboard/compliance/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, UploadCloud, Eye, Edit3, FileText, ShieldAlert, CalendarClock, UserCheck, Loader2 } from "lucide-react";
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, differenceInDays, addMonths, isValid, parseISO } from 'date-fns';

const COMPLIANCE_DOCS_STORAGE_KEY = "truckNetFleetComplianceDocs";

type DocumentStatus = "Valid" | "Expiring Soon" | "Expired";
type DocumentCategory = "Permit" | "Insurance" | "RC" | "License" | "PUC";

interface ComplianceDocument {
  id: string; // Unique ID for the document entry itself
  vehicleId?: string; // For vehicle-specific docs
  driverName?: string; // For driver-specific docs
  type: string; // e.g., "National Permit", "Comprehensive", "BS6 Diesel"
  issueDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  status: DocumentStatus;
}

interface AllComplianceDocuments {
  permits: ComplianceDocument[];
  insurance: ComplianceDocument[];
  rcDocuments: ComplianceDocument[];
  driverLicenses: ComplianceDocument[];
  pucCertificates: ComplianceDocument[];
}

const initialSamplePermits: ComplianceDocument[] = [
  { id: "PERMIT001", vehicleId: "TN-001", type: "National Permit", issueDate: "2023-01-15", expiryDate: "2025-01-14", status: "Valid" },
  { id: "PERMIT002", vehicleId: "TN-002", type: "State Permit (MH)", issueDate: "2023-08-01", expiryDate: "2024-10-31", status: "Expiring Soon" }, // Updated for Expiring Soon demo
  { id: "PERMIT003", vehicleId: "TN-003", type: "National Permit", issueDate: "2022-06-20", expiryDate: "2024-06-19", status: "Expired" },
];

const initialSampleInsurance: ComplianceDocument[] = [
  { id: "INS001", vehicleId: "TN-001", type: "Comprehensive", issueDate: "2024-03-01", expiryDate: "2025-02-28", status: "Valid" },
  { id: "INS002", vehicleId: "TN-004", type: "Third-Party Liability", issueDate: "2023-09-10", expiryDate: "2024-09-09", status: "Expiring Soon" },
];

const initialSampleRcDocuments: ComplianceDocument[] = [
  { id: "RC001", vehicleId: "TN-001", type: "Vehicle RC Book", issueDate: "2021-04-10", expiryDate: "2036-04-09", status: "Valid" },
  { id: "RC002", vehicleId: "TN-002", type: "Vehicle RC Card", issueDate: "2022-09-20", expiryDate: "2037-09-19", status: "Valid" },
  { id: "RC003", vehicleId: "TN-006", type: "Vehicle RC Card", issueDate: "2023-11-05", expiryDate: "2024-11-04", status: "Expiring Soon" },
];

const initialSampleDriverLicenses: ComplianceDocument[] = [
  { id: "LIC001", driverName: "Ramesh Kumar", type: "HMV + Hazmat", issueDate: "2020-07-01", expiryDate: "2025-06-30", status: "Valid" },
  { id: "LIC002", driverName: "Suresh Singh", type: "HMV", issueDate: "2021-11-15", expiryDate: "2024-09-14", status: "Expiring Soon" },
];

const initialSamplePucCertificates: ComplianceDocument[] = [
  { id: "PUC001", vehicleId: "TN-001", type: "BS6 Diesel", issueDate: "2024-01-20", expiryDate: "2025-01-19", status: "Valid" },
  { id: "PUC002", vehicleId: "TN-002", type: "BS6 Diesel", issueDate: "2024-07-01", expiryDate: "2024-09-30", status: "Expiring Soon" },
  { id: "PUC003", vehicleId: "TN-005", type: "BS4 Diesel", issueDate: "2023-05-10", expiryDate: "2024-05-09", status: "Expired" },
];

const initialAllDocuments: AllComplianceDocuments = {
  permits: initialSamplePermits,
  insurance: initialSampleInsurance,
  rcDocuments: initialSampleRcDocuments,
  driverLicenses: initialSampleDriverLicenses,
  pucCertificates: initialSamplePucCertificates,
};

const getStatusBadgeVariant = (status: DocumentStatus) => {
  switch (status) {
    case "Valid": return "bg-green-100 text-green-700";
    case "Expiring Soon": return "bg-yellow-100 text-yellow-700";
    case "Expired": return "bg-red-100 text-red-700";
    default: return "bg-secondary text-secondary-foreground";
  }
};

const calculateStatus = (expiryDateStr: string): DocumentStatus => {
  if (!expiryDateStr) return "Expired"; // Or handle as an error
  const expiry = parseISO(expiryDateStr);
  if (!isValid(expiry)) return "Expired"; // Invalid date string

  const today = new Date();
  const daysUntilExpiry = differenceInDays(expiry, today);

  if (daysUntilExpiry < 0) return "Expired";
  if (daysUntilExpiry <= 60) return "Expiring Soon"; // e.g., 2 months
  return "Valid";
};

const uploadDocumentSchema = z.object({
  category: z.enum(["Permit", "Insurance", "RC", "License", "PUC"], { required_error: "Category is required" }),
  documentId: z.string().min(3, "Document ID must be at least 3 characters"),
  vehicleIdOrDriverName: z.string().min(2, "Identifier must be at least 2 characters"),
  documentType: z.string().min(3, "Document type/details must be at least 3 characters"),
  issueDate: z.string().refine(val => isValid(parseISO(val)), { message: "Valid issue date is required" }),
  expiryDate: z.string().refine(val => isValid(parseISO(val)), { message: "Valid expiry date is required" }),
}).refine(data => parseISO(data.expiryDate) > parseISO(data.issueDate), {
  message: "Expiry date must be after issue date",
  path: ["expiryDate"],
});

type UploadDocumentFormValues = z.infer<typeof uploadDocumentSchema>;

const ComplianceSection: React.FC<{ title: string; icon: React.ElementType; documents: ComplianceDocument[]; typeLabel: string; idColumnName: string; }> =
({ title, icon: Icon, documents, typeLabel, idColumnName }) => {
  const { toast } = useToast();
  const handleActionClick = (action: string, docId: string) => {
    toast({
      title: `${action} Document`,
      description: `Action '${action.toLowerCase()}' for document ${docId} is a placeholder.`,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Icon className="h-6 w-6 text-accent" /> {title}</CardTitle>
        <CardDescription>Manage and track {title.toLowerCase()}. ({documents.length} records)</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{idColumnName}</TableHead>
              {documents[0]?.vehicleId || documents.some(doc => doc.vehicleId) ? <TableHead>Vehicle ID</TableHead> : null}
              {documents[0]?.driverName || documents.some(doc => doc.driverName) ? <TableHead>Driver Name</TableHead> : null}
              <TableHead>{typeLabel}</TableHead>
              <TableHead>Issue Date</TableHead>
              <TableHead>Expiry Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documents.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="font-medium">{doc.id}</TableCell>
                {documents[0]?.vehicleId || documents.some(d => d.vehicleId) ? <TableCell>{doc.vehicleId || 'N/A'}</TableCell> : null}
                {documents[0]?.driverName || documents.some(d => d.driverName) ? <TableCell>{doc.driverName || 'N/A'}</TableCell> : null}
                <TableCell>{doc.type}</TableCell>
                <TableCell>{doc.issueDate}</TableCell>
                <TableCell>{doc.expiryDate}</TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={`px-2 py-1 text-xs font-semibold rounded-full border-0 ${getStatusBadgeVariant(doc.status)}`}
                  >
                    {doc.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right space-x-1">
                  <Button variant="ghost" size="icon" onClick={() => handleActionClick("View", doc.id)} title="View Document">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleActionClick("Renew/Update", doc.id)} title="Renew/Update Document">
                    <Edit3 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
             {documents.length === 0 && (
              <TableRow>
                <TableCell colSpan={documents[0]?.vehicleId && documents[0]?.driverName ? 7 : (documents[0]?.vehicleId || documents[0]?.driverName ? 6 : 5)} className="text-center text-muted-foreground py-10">No documents found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};


export default function ComplianceDocumentsPage() {
  const { toast } = useToast();
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [allDocuments, setAllDocuments] = useState<AllComplianceDocuments>(initialAllDocuments);
  const [isLoading, setIsLoading] = useState(true);
  const [currentCategory, setCurrentCategory] = useState<DocumentCategory | ''>('');

  const form = useForm<UploadDocumentFormValues>({
    resolver: zodResolver(uploadDocumentSchema),
    defaultValues: {
      category: undefined,
      documentId: "",
      vehicleIdOrDriverName: "",
      documentType: "",
      issueDate: format(new Date(), 'yyyy-MM-dd'),
      expiryDate: format(addMonths(new Date(), 12), 'yyyy-MM-dd'),
    }
  });

  useEffect(() => {
    setIsLoading(true);
    try {
      const storedDocs = localStorage.getItem(COMPLIANCE_DOCS_STORAGE_KEY);
      if (storedDocs) {
        const parsedDocs = JSON.parse(storedDocs) as AllComplianceDocuments;
        // Ensure all categories exist, even if empty, and recalculate status for robustness
        const validatedDocs: AllComplianceDocuments = {
          permits: (parsedDocs.permits || []).map(d => ({...d, status: calculateStatus(d.expiryDate)})),
          insurance: (parsedDocs.insurance || []).map(d => ({...d, status: calculateStatus(d.expiryDate)})),
          rcDocuments: (parsedDocs.rcDocuments || []).map(d => ({...d, status: calculateStatus(d.expiryDate)})),
          driverLicenses: (parsedDocs.driverLicenses || []).map(d => ({...d, status: calculateStatus(d.expiryDate)})),
          pucCertificates: (parsedDocs.pucCertificates || []).map(d => ({...d, status: calculateStatus(d.expiryDate)})),
        };
        setAllDocuments(validatedDocs);
      } else {
        // Recalculate status for initial sample data as well
        const initialWithCalculatedStatus: AllComplianceDocuments = {
          permits: initialSamplePermits.map(d => ({...d, status: calculateStatus(d.expiryDate)})),
          insurance: initialSampleInsurance.map(d => ({...d, status: calculateStatus(d.expiryDate)})),
          rcDocuments: initialSampleRcDocuments.map(d => ({...d, status: calculateStatus(d.expiryDate)})),
          driverLicenses: initialSampleDriverLicenses.map(d => ({...d, status: calculateStatus(d.expiryDate)})),
          pucCertificates: initialSamplePucCertificates.map(d => ({...d, status: calculateStatus(d.expiryDate)})),
        };
        setAllDocuments(initialWithCalculatedStatus);
        localStorage.setItem(COMPLIANCE_DOCS_STORAGE_KEY, JSON.stringify(initialWithCalculatedStatus));
      }
    } catch (error) {
        console.error("Error accessing localStorage for compliance docs:", error);
        setAllDocuments(initialAllDocuments); // Fallback
        toast({
            variant: "destructive",
            title: "Storage Error",
            description: "Could not load compliance data. Displaying sample data."
        });
    }
    setIsLoading(false);
  }, [toast]);

  const onUploadSubmit: SubmitHandler<UploadDocumentFormValues> = (data) => {
    const newDocument: ComplianceDocument = {
      id: data.documentId,
      type: data.documentType,
      issueDate: data.issueDate,
      expiryDate: data.expiryDate,
      status: calculateStatus(data.expiryDate),
    };

    if (data.category === "Permit" || data.category === "Insurance" || data.category === "RC" || data.category === "PUC") {
      newDocument.vehicleId = data.vehicleIdOrDriverName;
    } else if (data.category === "License") {
      newDocument.driverName = data.vehicleIdOrDriverName;
    }

    const updatedDocuments = { ...allDocuments };

    switch (data.category) {
      case "Permit": updatedDocuments.permits = [...updatedDocuments.permits, newDocument]; break;
      case "Insurance": updatedDocuments.insurance = [...updatedDocuments.insurance, newDocument]; break;
      case "RC": updatedDocuments.rcDocuments = [...updatedDocuments.rcDocuments, newDocument]; break;
      case "License": updatedDocuments.driverLicenses = [...updatedDocuments.driverLicenses, newDocument]; break;
      case "PUC": updatedDocuments.pucCertificates = [...updatedDocuments.pucCertificates, newDocument]; break;
    }

    setAllDocuments(updatedDocuments);
    localStorage.setItem(COMPLIANCE_DOCS_STORAGE_KEY, JSON.stringify(updatedDocuments));
    toast({
      title: "Document Added!",
      description: `${data.category} document '${data.documentId}' has been successfully added.`,
    });
    form.reset({
      category: undefined,
      documentId: "",
      vehicleIdOrDriverName: "",
      documentType: "",
      issueDate: format(new Date(), 'yyyy-MM-dd'),
      expiryDate: format(addMonths(new Date(), 12), 'yyyy-MM-dd'),
    });
    setCurrentCategory('');
    setIsUploadDialogOpen(false);
  };

  const identifierLabel = currentCategory === "License" ? "Driver Name" : "Vehicle ID";

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading compliance data...</p>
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
            <ShieldAlert className="h-8 w-8" /> Compliance & Document Management
          </h1>
          <p className="text-muted-foreground">
            Oversee all regulatory documents and compliance statuses for your fleet.
          </p>
        </div>
        <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              form.reset({ // Reset form when opening dialog
                category: undefined,
                documentId: `DOC-${Date.now().toString().slice(-6)}`,
                vehicleIdOrDriverName: "",
                documentType: "",
                issueDate: format(new Date(), 'yyyy-MM-dd'),
                expiryDate: format(addMonths(new Date(), 12), 'yyyy-MM-dd'),
              });
              setCurrentCategory('');
              setIsUploadDialogOpen(true);
            }}>
              <UploadCloud className="mr-2 h-5 w-5" /> Upload New Document
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Upload New Compliance Document</DialogTitle>
              <DialogDescription>
                Fill in the details for the new compliance document.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onUploadSubmit)}>
                <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Document Category</FormLabel>
                        <Select
                          onValueChange={(value: DocumentCategory) => {
                            field.onChange(value);
                            setCurrentCategory(value);
                          }}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select document category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Permit">Permit</SelectItem>
                            <SelectItem value="Insurance">Insurance</SelectItem>
                            <SelectItem value="RC">RC Document</SelectItem>
                            <SelectItem value="License">Driver License</SelectItem>
                            <SelectItem value="PUC">PUC Certificate</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {currentCategory && (
                    <>
                      <FormField
                        control={form.control}
                        name="documentId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Document ID / Number</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., PERM12345, POLICYABC" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="vehicleIdOrDriverName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{identifierLabel}</FormLabel>
                            <FormControl>
                              <Input placeholder={currentCategory === "License" ? "e.g., Ramesh Kumar" : "e.g., TN-001"} {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="documentType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Specific Type / Description</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., National Permit, Comprehensive, HMV License" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                       <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="issueDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Issue Date</FormLabel>
                                <FormControl>
                                  <Input type="date" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="expiryDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Expiry Date</FormLabel>
                                <FormControl>
                                  <Input type="date" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                       </div>
                    </>
                  )}
                </div>
                <DialogFooter className="mt-4 pt-4 border-t">
                  <DialogClose asChild>
                    <Button type="button" variant="outline" onClick={() => {form.reset(); setCurrentCategory('');}}>Cancel</Button>
                  </DialogClose>
                  <Button type="submit" disabled={!currentCategory || form.formState.isSubmitting}>
                    {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Add Document
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <ComplianceSection
        title="Vehicle Permits"
        icon={FileText}
        documents={allDocuments.permits}
        typeLabel="Permit Type"
        idColumnName="Permit ID"
      />
      <ComplianceSection
        title="Vehicle Insurance"
        icon={ShieldAlert}
        documents={allDocuments.insurance}
        typeLabel="Policy Type"
        idColumnName="Policy ID"
      />
       <ComplianceSection
        title="Vehicle RC Documents"
        icon={FileText}
        documents={allDocuments.rcDocuments}
        typeLabel="RC Type"
        idColumnName="RC ID"
      />
      <ComplianceSection
        title="Driver Licenses"
        icon={UserCheck}
        documents={allDocuments.driverLicenses}
        typeLabel="License Category"
        idColumnName="License ID"
      />
      <ComplianceSection
        title="PUC Certificates"
        icon={CalendarClock}
        documents={allDocuments.pucCertificates}
        typeLabel="Certificate Type"
        idColumnName="Certificate ID"
      />
    </div>
  );
}

    