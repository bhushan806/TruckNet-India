
// src/app/error.tsx
"use client"; 

import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error("Global Error Boundary Caught:", error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4">
          <AlertTriangle className="h-16 w-16 text-destructive mb-6" />
          <h1 className="text-3xl font-bold text-destructive mb-2">Oops! Something went wrong.</h1>
          <p className="text-lg text-muted-foreground mb-6 text-center max-w-md">
            We encountered an unexpected error. Please try again, or if the problem persists, contact support.
          </p>
          {error?.message && (
             <p className="text-sm text-muted-foreground mb-4 bg-muted p-3 rounded-md border max-w-xl overflow-auto">
                Error details: {error.message}
             </p>
          )}
          <Button
            onClick={() => reset()}
            variant="default"
            size="lg"
          >
            Try Again
          </Button>
           <Button
            onClick={() => window.location.href = '/homepage'}
            variant="outline"
            size="lg"
            className="mt-4"
          >
            Go to Homepage
          </Button>
        </div>
      </body>
    </html>
  );
}
