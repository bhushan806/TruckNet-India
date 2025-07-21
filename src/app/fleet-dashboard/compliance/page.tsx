
// src/app/fleet-dashboard/compliance/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, UploadCloud, Eye, Edit3, FileText, ShieldAlert, CalendarClock, UserCheck, Loader2, Trash2, AlertTriangle } from "lucide-react";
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
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, differenceInDays, addMonths, isValid, parseISO } from 'date-fns';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { collection, addDoc, getDocs, doc, deleteDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from '@/components/ui/skeleton';


type DocumentStatus = "Valid" | "Expiring Soon" | "Expired";
type DocumentCategory = "Permit" | "Insurance" | "RC" | "License" | "PUC";

interface ComplianceDocument {
  id: string; // Firestore document ID
  category: DocumentCategory;
  docId: string; // The user-facing ID like a permit number
  vehicleIdOrDriverName: string;
  type: string; // e.g., "National Permit", "Comprehensive", "BS6 Diesel"
  issueDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  status: DocumentStatus;
}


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
  docId: z.string().min(3, "Document ID must be at least 3 characters"),
  vehicleIdOrDriverName: z.string().min(2, "Identifier must be at least 2 characters"),
  type: z.string().min(3, "Document type/details must be at least 3 characters"),
  issueDate: z.string().refine(val => isValid(parseISO(val)), { message: "Valid issue date is required" }),
  expiryDate: z.string().refine(val => isValid(parseISO(val)), { message: "Valid expiry date is required" }),
}).refine(data => parseISO(data.expiryDate) > parseISO(data.issueDate), {
  message: "Expiry date must be after issue date",
  path: ["expiryDate"],
});

type UploadDocumentFormValues = z.infer<typeof uploadDocumentSchema>;


// --- Data Fetching and Mutations ---
const fetchComplianceDocs = async (): Promise<ComplianceDocument[]> => {
    if (!db) throw new Error("Firestore is not initialized.");
    const docsCollection = collection(db, 'complianceDocuments');
    const docsSnapshot = await getDocs(docsCollection);
    const docsList = docsSnapshot.docs.map(doc => {
        const data = doc.data();
        // Convert Firestore Timestamps to string dates (YYYY-MM-DD)
        const issueDate = data.issueDate instanceof Timestamp ? data.issueDate.toDate().toISOString().split('T')[0] : data.issueDate;
        const expiryDate = data.expiryDate instanceof Timestamp ? data.expiryDate.toDate().toISOString().split('T')[0] : data.expiryDate;
        
        return {
            id: doc.id,
            ...data,
            issueDate,
            expiryDate,
            status: calculateStatus(expiryDate), // Recalculate status on fetch
        } as ComplianceDocument;
    });
    return docsList;
};


const addComplianceDoc = async (newDoc: Omit<ComplianceDocument, 'id' | 'status'>) => {
    if (!db) throw new Error("Firestore is not initialized.");
    // Firestore will store these as string dates, which is fine for this app
    const docRef = await addDoc(collection(db, 'complianceDocuments'), newDoc);
    return { id: docRef.id, ...newDoc };
};

const deleteComplianceDoc = async (docId: string) => {
    if (!db) throw new Error("Firestore is not initialized.");
    await deleteDoc(doc(db, "complianceDocuments", docId));
};

const TableSkeleton = () => (
    <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
    </div>
);


const ComplianceSection: React.FC<{
  title: string;
  icon: React.ElementType;
  documents: ComplianceDocument[];
  category: DocumentCategory;
  onDelete: (id: string) => void;
  isDeleting: boolean;
  isLoading: boolean;
}> = ({ title, icon: Icon, documents, category, onDelete, isDeleting, isLoading }) => {
  const { toast } = useToast();
  const handleActionClick = (action: string, docId: string) => {
    toast({
      title: `${action} Document`,
      description: `Action '${action.toLowerCase()}' for document ${docId} is a placeholder.`,
    });
  };

  const filteredDocs = documents.filter(doc => doc.category === category);
  const idColumnName = category === 'License' ? 'Driver Name' : 'Vehicle ID';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Icon className="h-6 w-6 text-accent" /> {title}</CardTitle>
        <CardDescription>Manage and track {title.toLowerCase()}. ({filteredDocs.length} records)</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? <TableSkeleton /> : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Document ID</TableHead>
              <TableHead>{idColumnName}</TableHead>
              <TableHead>Type/Desc</TableHead>
              <TableHead>Issue Date</TableHead>
              <TableHead>Expiry Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredDocs.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="font-medium">{doc.docId}</TableCell>
                <TableCell>{doc.vehicleIdOrDriverName}</TableCell>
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
                  <Button variant="ghost" size="icon" onClick={() => handleActionClick("View", doc.docId)} title="View Document">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleActionClick("Renew/Update", doc.docId)} title="Renew/Update Document">
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => onDelete(doc.id)} title="Delete Document" disabled={isDeleting}>
                      <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
             {filteredDocs.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground py-10">No {title.toLowerCase()} found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        )}
      </CardContent>
    </Card>
  );
};


export default function ComplianceDocumentsPage() {
  const { toast } = useToast();
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<DocumentCategory | ''>('');
  const { currentUser, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  const { data: allDocuments, isLoading: isQueryLoading, isError, error } = useQuery<ComplianceDocument[], Error>({
      queryKey: ['complianceDocs'],
      queryFn: fetchComplianceDocs,
      enabled: !!currentUser,
  });

  const addDocMutation = useMutation({
    mutationFn: addComplianceDoc,
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['complianceDocs'] });
        toast({ title: "Document Added!", description: "The compliance document has been added." });
        setIsUploadDialogOpen(false);
        form.reset();
        setCurrentCategory('');
    },
    onError: (err: Error) => {
        toast({ variant: "destructive", title: "Error Adding Document", description: err.message });
    },
  });

  const deleteDocMutation = useMutation({
    mutationFn: deleteComplianceDoc,
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['complianceDocs'] });
        toast({ title: "Document Removed", description: "The compliance document has been removed." });
    },
    onError: (err: Error) => {
        toast({ variant: "destructive", title: "Error Removing Document", description: err.message });
    },
  });

  const form = useForm<UploadDocumentFormValues>({
    resolver: zodResolver(uploadDocumentSchema),
    defaultValues: {
      category: undefined,
      docId: "",
      vehicleIdOrDriverName: "",
      type: "",
      issueDate: format(new Date(), 'yyyy-MM-dd'),
      expiryDate: format(addMonths(new Date(), 12), 'yyyy-MM-dd'),
    }
  });

  const onUploadSubmit: SubmitHandler<UploadDocumentFormValues> = (data) => {
     addDocMutation.mutate({
         ...data,
         category: data.category as DocumentCategory,
     });
  };

  const identifierLabel = currentCategory === "License" ? "Driver Name" : "Vehicle ID";
  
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

  if (isError) {
    return (
         <div className="space-y-8">
            <h1 className="text-3xl font-bold text-primary mt-4 flex items-center gap-2">
                <ShieldAlert className="h-8 w-8" /> Compliance & Document Management
            </h1>
            <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Error Loading Documents</AlertTitle>
                <AlertDescription>
                    {error.message || "Could not fetch compliance data from the database."}
                </AlertDescription>
            </Alert>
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
                docId: `DOC-${Date.now().toString().slice(-6)}`,
                vehicleIdOrDriverName: "",
                type: "",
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
                        name="docId"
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
                        name="type"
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
                  <Button type="submit" disabled={!currentCategory || addDocMutation.isPending}>
                    {addDocMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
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
        documents={allDocuments || []}
        category="Permit"
        onDelete={(id) => deleteDocMutation.mutate(id)}
        isDeleting={deleteDocMutation.isPending}
        isLoading={isQueryLoading}
      />
      <ComplianceSection
        title="Vehicle Insurance"
        icon={ShieldAlert}
        documents={allDocuments || []}
        category="Insurance"
        onDelete={(id) => deleteDocMutation.mutate(id)}
        isDeleting={deleteDocMutation.isPending}
        isLoading={isQueryLoading}
      />
       <ComplianceSection
        title="Vehicle RC Documents"
        icon={FileText}
        documents={allDocuments || []}
        category="RC"
        onDelete={(id) => deleteDocMutation.mutate(id)}
        isDeleting={deleteDocMutation.isPending}
        isLoading={isQueryLoading}
      />
      <ComplianceSection
        title="Driver Licenses"
        icon={UserCheck}
        documents={allDocuments || []}
        category="License"
        onDelete={(id) => deleteDocMutation.mutate(id)}
        isDeleting={deleteDocMutation.isPending}
        isLoading={isQueryLoading}
      />
      <ComplianceSection
        title="PUC Certificates"
        icon={CalendarClock}
        documents={allDocuments || []}
        category="PUC"
        onDelete={(id) => deleteDocMutation.mutate(id)}
        isDeleting={deleteDocMutation.isPending}
        isLoading={isQueryLoading}
      />
    </div>
  );
}
