
// src/app/page.tsx
"use client"; 

import React, { useState, useEffect } from 'react';
import { OptimizeRouteForm } from '@/app/optimize-route-components/OptimizeRouteForm';
import { RouteSuggestionDisplay } from '@/app/optimize-route-components/RouteSuggestionDisplay';
import type { OptimizeRouteOutput } from '@/ai/flows/optimize-route';
import { Loader2 } from 'lucide-react'; 
import { useTranslation } from "@/hooks/useTranslation";

export default function AIPoweredAssistantPage() {
  const [optimizedRoute, setOptimizedRoute] = useState<OptimizeRouteOutput | null>(null);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const { t } = useTranslation();

  const handleRouteOptimized = (data: OptimizeRouteOutput) => {
    setOptimizedRoute(data);
  };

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
      
      <OptimizeRouteForm 
        onRouteOptimized={handleRouteOptimized} 
        setIsLoading={setIsLoadingRoute}
        isLoading={isLoadingRoute}
      />
      
      {isLoadingRoute && (
        <div className="mt-8 text-center">
          <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-foreground bg-card transition ease-in-out duration-150 cursor-not-allowed">
            <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5 text-primary" />
            {t('processing')}...
          </div>
        </div>
      )}

      {!isLoadingRoute && optimizedRoute && (
        <RouteSuggestionDisplay suggestion={optimizedRoute} />
      )}
    </div>
  );
}

    