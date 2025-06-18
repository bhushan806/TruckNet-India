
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
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const { toast } = useToast(); 
  const router = useRouter();
  const { login, currentUser, loading: authLoading, isAuthServiceAvailable, authServiceWarning } = useAuth(); 
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false); 

  useEffect(() => {
    if (!authLoading && currentUser && isAuthServiceAvailable) {
      toast({
        title: "Already Logged In",
        description: "Redirecting to your portal...",
        duration: 2500,
      });
      // Determine user type and redirect accordingly - for now, default to fleet-dashboard
      // In a real app, you might check user role from currentUser.customClaims or similar
      router.push('/fleet-dashboard'); 
    }
  }, [currentUser, authLoading, router, toast, isAuthServiceAvailable]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (!isAuthServiceAvailable) {
      toast({
        variant: "destructive",
        title: "Login System Unavailable",
        description: authServiceWarning || "Cannot log in due to a system configuration issue. Please check warnings or contact support.",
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

    setIsSubmitting(true);
    try {
      const userCredential = await login(email, password);
      if (userCredential) { // login function in AuthContext now returns null if auth service is disabled
        toast({
          title: "Login Successful!",
          description: "Welcome back! Redirecting...", 
        });
        // Determine user type and redirect accordingly
        router.push('/fleet-dashboard'); 
      }
      // If userCredential is null, it means login was blocked by AuthContext due to config issues, toast already shown by AuthContext.
    } catch (error: any) {
      console.error("Login Page Error:", error);
      let errorMessage = "An unknown error occurred during login.";
      if (error.code) {
        switch (error.code) {
          case 'auth/user-not-found':
          case 'auth/wrong-password':
          case 'auth/invalid-credential': // Catches common invalid email/password cases
            errorMessage = "Invalid email or password. Please check your credentials and try again.";
            break;
          case 'auth/invalid-email':
            errorMessage = "The email address is not valid. Please enter a correctly formatted email.";
            break;
          case 'auth/too-many-requests':
            errorMessage = "Access to this account has been temporarily disabled due to many failed login attempts. You can immediately restore it by resetting your password or you can try again later.";
            break;
          case 'auth/network-request-failed':
            errorMessage = "A network error occurred. Please check your internet connection and try again.";
            break;
          default:
            errorMessage = `Login failed: ${error.message || "An unexpected error occurred. Please try again or contact support."}`;
        }
      } else if (error.message) { 
         errorMessage = error.message;
      }
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Display loading indicator if auth state is loading AND firebase service is expected to be available
  if (authLoading && isAuthServiceAvailable) { 
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading authentication status...</p>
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
        
        {!isAuthServiceAvailable && authServiceWarning && (
          <div className="px-6 pb-4">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Important: Authentication System Offline</AlertTitle>
              <AlertDescription className="text-xs space-y-1">
                <p className="font-semibold">Login and other Firebase-dependent features are currently disabled.</p>
                <p className="font-mono bg-destructive/10 p-2 rounded-md text-destructive-foreground text-[10px] leading-tight whitespace-pre-wrap">{authServiceWarning}</p>
                <p className="mt-1">Please carefully review the instructions above and in your browser's developer console to resolve this Firebase environment setup issue.</p>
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
                disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
                aria-disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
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
                disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
                aria-disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
              />
            </div>
             <div className="flex items-center justify-between text-sm">
              <Link
                href="/forgot-password" // This page doesn't exist yet, but link is conventional
                className={cn(
                  "text-muted-foreground hover:text-primary hover:underline",
                  (!isAuthServiceAvailable || authLoading || isSubmitting) && "pointer-events-none opacity-50"
                )}
                aria-disabled={!isAuthServiceAvailable || authLoading || isSubmitting}
                tabIndex={(!isAuthServiceAvailable || authLoading || isSubmitting) ? -1 : undefined}
              >
                Forgot password?
              </Link>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4 pt-2">
            <Button 
              type="submit" 
              className="w-full hover:shadow-md focus-visible:shadow-md transition-all duration-150 ease-in-out" 
              disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
              aria-disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
            >
              {(isSubmitting || (authLoading && isAuthServiceAvailable)) ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <LogIn className="mr-2 h-5 w-5" />}
              {(isSubmitting || (authLoading && isAuthServiceAvailable)) ? 'Processing...' : 'Login'}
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
            (!isAuthServiceAvailable || authLoading || isSubmitting) && "pointer-events-none opacity-50"
          )}
          aria-disabled={!isAuthServiceAvailable || authLoading || isSubmitting}
          tabIndex={(!isAuthServiceAvailable || authLoading || isSubmitting) ? -1 : undefined}
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
