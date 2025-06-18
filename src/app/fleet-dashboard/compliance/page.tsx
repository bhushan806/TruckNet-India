// src/app/fleet-dashboard/compliance/page.tsx
"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, UploadCloud, Eye, Edit3, FileText, ShieldAlert, CalendarClock, UserCheck } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

type DocumentStatus = "Valid" | "Expiring Soon" | "Expired";

interface ComplianceDocument {
  id: string;
  vehicleId?: string;
  driverName?: string;
  type: string;
  issueDate: string;
  expiryDate: string;
  status: DocumentStatus;
}

const samplePermits: ComplianceDocument[] = [
  { id: "PERMIT001", vehicleId: "TN-001", type: "National Permit", issueDate: "2023-01-15", expiryDate: "2025-01-14", status: "Valid" },
  { id: "PERMIT002", vehicleId: "TN-002", type: "State Permit (MH)", issueDate: "2023-08-01", expiryDate: "2024-07-31", status: "Expiring Soon" },
  { id: "PERMIT003", vehicleId: "TN-003", type: "National Permit", issueDate: "2022-06-20", expiryDate: "2024-06-19", status: "Expired" },
];

const sampleInsurance: ComplianceDocument[] = [
  { id: "INS001", vehicleId: "TN-001", type: "Comprehensive", issueDate: "2024-03-01", expiryDate: "2025-02-28", status: "Valid" },
  { id: "INS002", vehicleId: "TN-004", type: "Third-Party Liability", issueDate: "2023-09-10", expiryDate: "2024-09-09", status: "Expiring Soon" },
];

const sampleDriverLicenses: ComplianceDocument[] = [
  { id: "LIC001", driverName: "Ramesh Kumar", type: "HMV + Hazmat", issueDate: "2020-07-01", expiryDate: "2025-06-30", status: "Valid" },
  { id: "LIC002", driverName: "Suresh Singh", type: "HMV", issueDate: "2021-11-15", expiryDate: "2024-08-14", status: "Expiring Soon" },
];

const samplePucCertificates: ComplianceDocument[] = [
  { id: "PUC001", vehicleId: "TN-001", type: "BS6 Diesel", issueDate: "2024-01-20", expiryDate: "2025-01-19", status: "Valid" },
  { id: "PUC002", vehicleId: "TN-002", type: "BS6 Diesel", issueDate: "2024-07-01", expiryDate: "2024-09-30", status: "Expiring Soon" },
  { id: "PUC003", vehicleId: "TN-005", type: "BS4 Diesel", issueDate: "2023-05-10", expiryDate: "2024-05-09", status: "Expired" },
];

const sampleRcDocuments: ComplianceDocument[] = [
  { id: "RC001", vehicleId: "TN-001", type: "Vehicle RC Book", issueDate: "2021-04-10", expiryDate: "2036-04-09", status: "Valid" },
  { id: "RC002", vehicleId: "TN-002", type: "Vehicle RC Card", issueDate: "2022-09-20", expiryDate: "2037-09-19", status: "Valid" },
  { id: "RC003", vehicleId: "TN-003", type: "Vehicle RC Book", issueDate: "2019-07-01", expiryDate: "2034-06-30", status: "Valid" },
  { id: "RC004", vehicleId: "TN-006", type: "Vehicle RC Card", issueDate: "2023-11-05", expiryDate: "2024-11-04", status: "Expiring Soon" }, // Example for expiring soon if validity is short
];


const getStatusBadgeVariant = (status: DocumentStatus) => {
  switch (status) {
    case "Valid":
      return "bg-green-100 text-green-700";
    case "Expiring Soon":
      return "bg-yellow-100 text-yellow-700";
    case "Expired":
      return "bg-red-100 text-red-700";
    default:
      return "bg-secondary text-secondary-foreground";
  }
};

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
        <CardDescription>Manage and track {title.toLowerCase()}.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{idColumnName}</TableHead>
              {documents[0]?.vehicleId && <TableHead>Vehicle ID</TableHead>}
              {documents[0]?.driverName && <TableHead>Driver Name</TableHead>}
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
                {doc.vehicleId && <TableCell>{doc.vehicleId}</TableCell>}
                {doc.driverName && <TableCell>{doc.driverName}</TableCell>}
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
                <TableCell className="text-right space-x-2">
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
                <TableCell colSpan={7} className="text-center text-muted-foreground">No documents found.</TableCell>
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

  const handleUploadNewDocument = () => {
     toast({
      title: "Upload New Document",
      description: "The 'Upload New Document' functionality will be implemented soon!",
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
            <ShieldAlert className="h-8 w-8" /> Compliance & Document Management
          </h1>
          <p className="text-muted-foreground">
            Oversee all regulatory documents and compliance statuses for your fleet.
          </p>
        </div>
        <Button onClick={handleUploadNewDocument}>
          <UploadCloud className="mr-2 h-5 w-5" /> Upload New Document
        </Button>
      </div>

      <ComplianceSection 
        title="Vehicle Permits" 
        icon={FileText} 
        documents={samplePermits} 
        typeLabel="Permit Type"
        idColumnName="Permit ID"
      />
      <ComplianceSection 
        title="Vehicle Insurance" 
        icon={ShieldAlert} 
        documents={sampleInsurance} 
        typeLabel="Policy Type"
        idColumnName="Policy ID"
      />
       <ComplianceSection 
        title="Vehicle RC Documents" 
        icon={FileText} // Using FileText for RC documents as well
        documents={sampleRcDocuments} 
        typeLabel="RC Type"
        idColumnName="RC ID"
      />
      <ComplianceSection 
        title="Driver Licenses" 
        icon={UserCheck} 
        documents={sampleDriverLicenses} 
        typeLabel="License Category"
        idColumnName="License ID"
      />
      <ComplianceSection 
        title="PUC Certificates" 
        icon={CalendarClock} // Using CalendarClock as a metaphor for timed checks
        documents={samplePucCertificates} 
        typeLabel="Certificate Type"
        idColumnName="Certificate ID"
      />

    </div>
  );
}
