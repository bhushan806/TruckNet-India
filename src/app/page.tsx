// src/app/page.tsx
"use client"; 

import React, { useState } from 'react';
import { OptimizeRouteForm } from '@/app/optimize-route-components/OptimizeRouteForm';
import { RouteSuggestionDisplay } from '@/app/optimize-route-components/RouteSuggestionDisplay';
import type { OptimizeRouteOutput } from '@/ai/flows/optimize-route';
import { Loader2 } from 'lucide-react'; 
import { useTranslation } from "@/hooks/useTranslation";
import { GenerateTripSummaryForm } from "@/app/trip-summary-components/GenerateTripSummaryForm";
import { TripSummaryDisplay } from "@/app/trip-summary-components/TripSummaryDisplay";
import type { GenerateTripSummaryOutput } from "@/ai/flows/generate-trip-summary-flow";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FindMatchingLoadsForm } from './ai-tools-components/FindMatchingLoadsForm';
import { MatchingLoadsDisplay } from './ai-tools-components/MatchingLoadsDisplay';
import { FindMatchingLoadsOutput } from '@/ai/flows/find-matching-loads-flow';
import { useAuth } from '@/contexts/AuthContext';

export default function AIPoweredAssistantPage() {
  const [optimizedRoute, setOptimizedRoute] = useState<OptimizeRouteOutput | null>(null);
  const [tripSummary, setTripSummary] = useState<GenerateTripSummaryOutput | null>(null);
  const [matchingLoads, setMatchingLoads] = useState<FindMatchingLoadsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useTranslation();
  const { userProfile } = useAuth();

  const clearResults = () => {
    setOptimizedRoute(null);
    setTripSummary(null);
    setMatchingLoads(null);
  }

  const handleRouteOptimized = (data: OptimizeRouteOutput) => {
    clearResults();
    setOptimizedRoute(data);
  };

  const handleSummaryGenerated = (data: GenerateTripSummaryOutput) => {
    clearResults();
    setTripSummary(data);
  };

  const handleLoadsFound = (data: FindMatchingLoadsOutput) => {
    clearResults();
    setMatchingLoads(data);
  }
  
  const canSeeLoadMatcher = userProfile?.role === 'admin' || userProfile?.role === 'operator';

  return (
    <div className="container mx-auto py-8 px-4 flex flex-col items-center space-y-10">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-primary sm:text-5xl md:text-6xl">
          {t('aiAssistantHub')}
        </h1>
        <p className="mt-3 max-w-md mx-auto text-lg text-muted-foreground sm:text-xl md:mt-5 md:max-w-3xl">
          {t('aiAssistantHubDescription')}
        </p>
      </div>
      
      <Tabs defaultValue="route-optimizer" className="w-full max-w-2xl">
        <TabsList className={`grid w-full ${canSeeLoadMatcher ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <TabsTrigger value="route-optimizer">Route Optimizer</TabsTrigger>
          <TabsTrigger value="trip-summary">Trip Summary</TabsTrigger>
          {canSeeLoadMatcher && <TabsTrigger value="load-matcher">Find Loads</TabsTrigger>}
        </TabsList>
        <TabsContent value="route-optimizer">
          <OptimizeRouteForm 
            onRouteOptimized={handleRouteOptimized} 
            setIsLoading={setIsLoading}
            isLoading={isLoading}
          />
        </TabsContent>
        <TabsContent value="trip-summary">
          <GenerateTripSummaryForm
            onSummaryGenerated={handleSummaryGenerated}
            setIsLoading={setIsLoading}
            isLoading={isLoading}
          />
        </TabsContent>
        {canSeeLoadMatcher && (
          <TabsContent value="load-matcher">
            <FindMatchingLoadsForm
              onLoadsFound={handleLoadsFound}
              setIsLoading={setIsLoading}
              isLoading={isLoading}
            />
          </TabsContent>
        )}
      </Tabs>
      
      {isLoading && (
        <div className="mt-8 text-center">
          <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-foreground bg-card transition ease-in-out duration-150 cursor-not-allowed">
            <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5 text-primary" />
            {t('processing')}...
          </div>
        </div>
      )}

      {!isLoading && optimizedRoute && (
        <RouteSuggestionDisplay suggestion={optimizedRoute} />
      )}

      {!isLoading && tripSummary && (
        <TripSummaryDisplay summaryData={tripSummary} />
      )}

      {!isLoading && matchingLoads && (
        <MatchingLoadsDisplay result={matchingLoads} />
      )}
    </div>
  );
}
