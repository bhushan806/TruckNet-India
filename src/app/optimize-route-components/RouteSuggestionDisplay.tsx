
// src/app/optimize-route-components/RouteSuggestionDisplay.tsx
"use client";

import type { OptimizeRouteOutput } from "@/ai/flows/optimize-route";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Clock, Fuel, MapPin, Info, Sparkles, CloudSun, RouteIcon, TrafficCone } from "lucide-react"; 
import React from 'react';

interface RouteSuggestionDisplayProps {
  suggestion: OptimizeRouteOutput | null;
}

export function RouteSuggestionDisplay({ suggestion }: RouteSuggestionDisplayProps) {
  if (!suggestion?.optimizedRouteSuggestion) {
    return null;
  }

  const {
    routeSummary,
    estimatedTravelTimeHours,
    estimatedFuelConsumptionLiters,
    waypoints,
    justification,
    currentTrafficInfo, // New field from updated output schema
    currentWeatherInfo, // New field from updated output schema
  } = suggestion.optimizedRouteSuggestion;

  return (
    <Card className="w-full max-w-2xl mt-8 shadow-2xl">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center text-primary flex items-center justify-center gap-2">
          <RouteIcon className="h-7 w-7" /> AI Assistant's Route Suggestion
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-accent mb-1 flex items-center gap-2">
            <Info className="h-5 w-5" /> Route Summary
          </h3>
          <p className="text-foreground/90">{routeSummary}</p>
        </div>

        <Separator />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="text-md font-semibold text-accent mb-1 flex items-center gap-2">
              <Clock className="h-5 w-5" /> Estimated Travel Time
            </h4>
            <p className="text-foreground/90">{estimatedTravelTimeHours} hours</p>
          </div>
          <div>
            <h4 className="text-md font-semibold text-accent mb-1 flex items-center gap-2">
              <Fuel className="h-5 w-5" /> Estimated Fuel Consumption
            </h4>
            <p className="text-foreground/90">{estimatedFuelConsumptionLiters} liters</p>
          </div>
        </div>
        
        {(currentTrafficInfo || currentWeatherInfo) && <Separator />}

        {currentTrafficInfo && (
          <div>
            <h4 className="text-md font-semibold text-accent mb-1 flex items-center gap-2">
              <TrafficCone className="h-5 w-5" /> Current Traffic
            </h4>
            <p className="text-sm text-foreground/80 italic">{currentTrafficInfo}</p>
          </div>
        )}

        {currentWeatherInfo && (
          <div>
            <h4 className="text-md font-semibold text-accent mb-1 flex items-center gap-2">
              <CloudSun className="h-5 w-5" /> Current Weather
            </h4>
            <p className="text-sm text-foreground/80 italic">{currentWeatherInfo}</p>
          </div>
        )}


        <Separator />

        <div>
          <h3 className="text-lg font-semibold text-accent mb-2 flex items-center gap-2">
            <MapPin className="h-5 w-5" /> Suggested Waypoints
          </h3>
          {waypoints && waypoints.length > 0 ? (
            <ul className="list-disc list-inside space-y-1 pl-2 text-foreground/90">
              {waypoints.map((waypoint, index) => (
                <li key={index}>{waypoint}</li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">No specific waypoints suggested.</p>
          )}
        </div>
        
        <Separator />

        <div>
          <h3 className="text-lg font-semibold text-accent mb-1 flex items-center gap-2">
           <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-brain-circuit"><path d="M12 5a3 3 0 1 0-5.993.142"/><path d="M18 5a3 3 0 1 0-5.993.142"/><path d="M5 12a3 3 0 1 0 .142 5.993"/><path d="M19.858 12A3 3 0 1 0 18 17.993"/><path d="M12 13a3 3 0 1 0 .142 5.993"/><path d="M12 5a3 3 0 1 0 5.993.142"/><path d="M6 5a3 3 0 1 0 5.993.142"/><path d="M17.858 12a3 3 0 1 1-1.726 2.288"/><path d="M6.142 12a3 3 0 1 1-1.726 2.288"/><path d="M12 13a3 3 0 1 0-1.726-2.288"/><path d="M12 19a3 3 0 1 0-1.726-2.288"/><path d="M14.5 15.5h-5"/><path d="M12 12v-3"/><path d="M12 19v-3"/><path d="M15.5 12.5v-2"/><path d="M8.5 12.5v-2"/><path d="M18 12h-3"/><path d="M9 12H6"/></svg>
            Optimization Justification
          </h3>
          <p className="text-foreground/90 bg-muted/30 p-3 rounded-md border border-border">
            {justification}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
