// src/app/page.tsx
"use client"; 

import React, { useState } from 'react';
import { OptimizeRouteForm } from '@/app/optimize-route-components/OptimizeRouteForm';
import { RouteSuggestionDisplay } from '@/app/optimize-route-components/RouteSuggestionDisplay';
import type { OptimizeRouteOutput } from '@/ai/flows/optimize-route';

import { GenerateTripSummaryForm } from '@/app/trip-summary-components/GenerateTripSummaryForm';
import { TripSummaryDisplay } from '@/app/trip-summary-components/TripSummaryDisplay';
import type { GenerateTripSummaryOutput } from '@/ai/flows/generate-trip-summary-flow';
import { Separator } from '@/components/ui/separator';


export default function AIPoweredAssistantPage() {
  const [optimizedRoute, setOptimizedRoute] = useState<OptimizeRouteOutput | null>(null);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);

  const [tripSummary, setTripSummary] = useState<GenerateTripSummaryOutput | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  const handleRouteOptimized = (data: OptimizeRouteOutput) => {
    setOptimizedRoute(data);
  };

  const handleSummaryGenerated = (data: GenerateTripSummaryOutput) => {
    setTripSummary(data);
  };

  return (
    <div className="container mx-auto py-8 px-4 flex flex-col items-center space-y-10">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-primary sm:text-5xl md:text-6xl">
          AI Assistant Hub
        </h1>
        <p className="mt-3 max-w-md mx-auto text-lg text-muted-foreground sm:text-xl md:mt-5 md:max-w-3xl">
          Leverage artificial intelligence for route optimization, trip summaries, insights, and operational support.
        </p>
      </div>
      
      {/* Optimize Route Section */}
      <OptimizeRouteForm 
        onRouteOptimized={handleRouteOptimized} 
        setIsLoading={setIsLoadingRoute}
        isLoading={isLoadingRoute}
      />
      
      {isLoadingRoute && (
        <div className="mt-8 text-center">
          <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-foreground bg-card transition ease-in-out duration-150 cursor-not-allowed">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Optimizing route...
          </div>
        </div>
      )}

      {!isLoadingRoute && optimizedRoute && (
        <RouteSuggestionDisplay suggestion={optimizedRoute} />
      )}

      <Separator className="my-12 w-full max-w-3xl" />

      {/* Generate Trip Summary Section */}
      <GenerateTripSummaryForm
        onSummaryGenerated={handleSummaryGenerated}
        setIsLoading={setIsLoadingSummary}
        isLoading={isLoadingSummary}
      />

      {isLoadingSummary && (
        <div className="mt-8 text-center">
          <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-foreground bg-card transition ease-in-out duration-150 cursor-not-allowed">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Generating summary...
          </div>
        </div>
      )}

      {!isLoadingSummary && tripSummary && (
        <TripSummaryDisplay summaryData={tripSummary} />
      )}

    </div>
  );
}
