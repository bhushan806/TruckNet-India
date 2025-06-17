
// src/app/login/page.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Truck, Loader2, AlertTriangle } from "lucide-react";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast"; 
import { useRouter } from 'next/navigation';
import { useAuth } from "@/contexts/AuthContext"; 
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


export default function LoginPage() {
  const { toast } = useToast(); 
  const router = useRouter();
  const { login, currentUser, loading: authLoading, isFirebaseError } = useAuth(); 
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false); 

  useEffect(() => {
    if (!authLoading && currentUser && !isFirebaseError) { // Only redirect if no error and logged in
      toast({
        title: "Already Logged In",
        description: "Redirecting to your portal...",
        duration: 2500,
      });
      router.push('/fleet-dashboard'); 
    }
  }, [currentUser, authLoading, router, toast, isFirebaseError]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (isFirebaseError) {
      toast({
        variant: "destructive",
        title: "System Error",
        description: "Cannot log in due to a Firebase configuration issue. Please contact support or check console.",
        duration: 7000,
      });
      return;
    }

    if (!email) {
      toast({
        variant: "destructive",
        title: "Email is required",
        description: "Please enter your email address.",
      });
      return;
    }
    if (!password) {
        toast({
          variant: "destructive",
          title: "Password is required",
          description: "Please enter your password.",
        });
        return;
      }

    setIsLoading(true);
    try {
      await login(email, password);
      toast({
        title: "Login Successful!",
        description: "Welcome back! Redirecting...", 
      });
      router.push('/fleet-dashboard'); 
    } catch (error: any) {
      console.error("Firebase Login Error:", error);
      let errorMessage = "An unknown error occurred during login.";
      if (error.code) {
        switch (error.code) {
          case 'auth/user-not-found':
          case 'auth/wrong-password':
          case 'auth/invalid-credential':
            errorMessage = "Invalid email or password. Please try again.";
            break;
          case 'auth/invalid-email':
            errorMessage = "The email address is not valid.";
            break;
          default:
            errorMessage = "Failed to login. Please check your credentials or contact support if the issue persists.";
        }
      } else if (error.message.includes("Firebase is not configured")) {
        errorMessage = error.message; // Use the specific message from AuthContext
      }
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading && !isFirebaseError) { // Show loading only if not a Firebase error state
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading...</p>
      </div>
    );
  }


  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center items-center mb-4 gap-2">
            <Truck className="h-10 w-10 text-primary" />
            <span className="text-2xl font-bold text-primary">TruckNet India</span>
          </div>
          <CardTitle className="text-3xl font-bold">Login</CardTitle>
          <CardDescription>
            Access your dashboard.
          </CardDescription>
        </CardHeader>
        
        {isFirebaseError && (
          <div className="px-6 pb-4">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Firebase Configuration Error!</AlertTitle>
              <AlertDescription>
                The application cannot connect to Firebase. Authentication is disabled. Please check the browser console for detailed instructions on how to fix your <code>.env.local</code> file and restart the server.
              </AlertDescription>
            </Alert>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                name="email" 
                type="email"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-input border-border focus:ring-primary"
                disabled={isLoading || isFirebaseError}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-input border-border focus:ring-primary"
                disabled={isLoading || isFirebaseError}
              />
            </div>
             <div className="flex items-center justify-between text-sm">
              <Link
                href="/forgot-password" 
                className={cn(
                  "text-muted-foreground hover:text-primary hover:underline",
                  isFirebaseError && "pointer-events-none opacity-50"
                )}
                aria-disabled={isFirebaseError}
                tabIndex={isFirebaseError ? -1 : undefined}
              >
                Forgot password?
              </Link>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4 pt-2">
            <Button type="submit" className="w-full hover:shadow-md focus-visible:shadow-md transition-all duration-150 ease-in-out" disabled={isLoading || authLoading || isFirebaseError}>
              {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <LogIn className="mr-2 h-5 w-5" />}
              {isLoading ? 'Logging in...' : 'Login'}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              By logging in, you agree to our <Link href="/terms" className="underline hover:text-primary">Terms of Service</Link> and <Link href="/privacy" className="underline hover:text-primary">Privacy Policy</Link>.
            </p>
          </CardFooter>
        </form>
      </Card>
       <p className="mt-8 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link 
          href="/signup" 
          className={cn(
            "font-semibold text-primary hover:underline",
            isFirebaseError && "pointer-events-none opacity-50"
          )}
          aria-disabled={isFirebaseError}
          tabIndex={isFirebaseError ? -1 : undefined}
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
