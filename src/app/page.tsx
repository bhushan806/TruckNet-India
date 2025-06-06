// src/app/page.tsx
"use client"; 

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { OptimizeRouteForm } from '@/app/optimize-route-components/OptimizeRouteForm';
import { RouteSuggestionDisplay } from '@/app/optimize-route-components/RouteSuggestionDisplay';
import type { OptimizeRouteOutput } from '@/ai/flows/optimize-route';

import { GenerateTripSummaryForm } from '@/app/trip-summary-components/GenerateTripSummaryForm';
import { TripSummaryDisplay } from '@/app/trip-summary-components/TripSummaryDisplay';
import type { GenerateTripSummaryOutput } from '@/ai/flows/generate-trip-summary-flow';
import { Separator } from '@/components/ui/separator';
import { Loader2 } from 'lucide-react';

export default function AIPoweredAssistantPage() {
  const router = useRouter();
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [optimizedRoute, setOptimizedRoute] = useState<OptimizeRouteOutput | null>(null);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);

  const [tripSummary, setTripSummary] = useState<GenerateTripSummaryOutput | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  useEffect(() => {
    const currentUserString = localStorage.getItem('truckNetCurrentUser');
    if (!currentUserString) {
      router.push('/login');
    } else {
      setIsLoadingAuth(false);
    }
  }, [router]);

  const handleRouteOptimized = (data: OptimizeRouteOutput) => {
    setOptimizedRoute(data);
  };

  const handleSummaryGenerated = (data: GenerateTripSummaryOutput) => {
    setTripSummary(data);
  };

  if (isLoadingAuth) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading Assistant...</p>
      </div>
    );
  }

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
      
      <OptimizeRouteForm 
        onRouteOptimized={handleRouteOptimized} 
        setIsLoading={setIsLoadingRoute}
        isLoading={isLoadingRoute}
      />
      
      {isLoadingRoute && (
        <div className="mt-8 text-center">
          <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-foreground bg-card transition ease-in-out duration-150 cursor-not-allowed">
            <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5 text-primary" />
            Optimizing route...
          </div>
        </div>
      )}

      {!isLoadingRoute && optimizedRoute && (
        <RouteSuggestionDisplay suggestion={optimizedRoute} />
      )}

      <Separator className="my-12 w-full max-w-3xl" />

      <GenerateTripSummaryForm
        onSummaryGenerated={handleSummaryGenerated}
        setIsLoading={setIsLoadingSummary}
        isLoading={isLoadingSummary}
      />

      {isLoadingSummary && (
        <div className="mt-8 text-center">
          <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-foreground bg-card transition ease-in-out duration-150 cursor-not-allowed">
            <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5 text-primary" />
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
