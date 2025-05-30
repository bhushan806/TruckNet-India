// src/app/page.tsx
"use client"; // This page now manages state, so it's a client component

import React, { useState } from 'react';
import { OptimizeRouteForm } from '@/app/optimize-route-components/OptimizeRouteForm';
import { RouteSuggestionDisplay } from '@/app/optimize-route-components/RouteSuggestionDisplay';
import type { OptimizeRouteOutput } from '@/ai/flows/optimize-route';

export default function AIPoweredRouteOptimizationPage() {
  const [optimizedRoute, setOptimizedRoute] = useState<OptimizeRouteOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleRouteOptimized = (data: OptimizeRouteOutput) => {
    setOptimizedRoute(data);
  };

  return (
    <div className="container mx-auto py-8 px-4 flex flex-col items-center space-y-10">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-primary sm:text-5xl md:text-6xl">
          AI-Powered Route Optimization
        </h1>
        <p className="mt-3 max-w-md mx-auto text-lg text-muted-foreground sm:text-xl md:mt-5 md:max-w-3xl">
          Leverage artificial intelligence to find the most efficient routes for your fleet, saving time and fuel.
        </p>
      </div>
      
      <OptimizeRouteForm 
        onRouteOptimized={handleRouteOptimized} 
        setIsLoading={setIsLoading}
        isLoading={isLoading}
      />
      
      {isLoading && (
        <div className="mt-8 text-center">
          <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-foreground bg-card transition ease-in-out duration-150 cursor-not-allowed">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Generating optimized route...
          </div>
        </div>
      )}

      {!isLoading && optimizedRoute && (
        <RouteSuggestionDisplay suggestion={optimizedRoute} />
      )}
    </div>
  );
}
