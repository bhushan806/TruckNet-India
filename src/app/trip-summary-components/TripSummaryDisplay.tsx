// src/app/trip-summary-components/TripSummaryDisplay.tsx
"use client";

import type { GenerateTripSummaryOutput } from "@/ai/flows/generate-trip-summary-flow";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FileText, ListChecks, Info, Sparkles, MessageSquareQuote } from "lucide-react";
import React from 'react';

interface TripSummaryDisplayProps {
  summaryData: GenerateTripSummaryOutput | null;
}

export function TripSummaryDisplay({ summaryData }: TripSummaryDisplayProps) {
  if (!summaryData) {
    return null;
  }

  const {
    summaryTitle,
    generatedSummary,
    keyHighlights,
    efficiencyNotes,
  } = summaryData;

  return (
    <Card className="w-full max-w-2xl mt-8 shadow-2xl">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center text-primary flex items-center justify-center gap-2">
          <FileText className="h-7 w-7" /> AI-Generated Trip Summary
        </CardTitle>
        <CardDescription className="text-center">{summaryTitle}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-accent mb-1 flex items-center gap-2">
            <Info className="h-5 w-5" /> Detailed Summary
          </h3>
          <p className="text-foreground/90 whitespace-pre-wrap bg-muted/30 p-3 rounded-md border border-border">{generatedSummary}</p>
        </div>

        <Separator />

        <div>
          <h3 className="text-lg font-semibold text-accent mb-2 flex items-center gap-2">
            <ListChecks className="h-5 w-5" /> Key Highlights
          </h3>
          {keyHighlights && keyHighlights.length > 0 ? (
            <ul className="list-disc list-inside space-y-1 pl-2 text-foreground/90">
              {keyHighlights.map((highlight, index) => (
                <li key={index}>{highlight}</li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">No specific highlights provided.</p>
          )}
        </div>
        
        {efficiencyNotes && (
          <>
            <Separator />
            <div>
              <h3 className="text-lg font-semibold text-accent mb-1 flex items-center gap-2">
                <Sparkles className="h-5 w-5" /> Efficiency Notes
              </h3>
              <p className="text-foreground/90 bg-muted/30 p-3 rounded-md border border-border">
                {efficiencyNotes}
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
