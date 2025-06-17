
// src/app/signup/page.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Truck, UserPlus, Loader2, AlertTriangle } from "lucide-react";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation';
import { useAuth } from "@/contexts/AuthContext"; 
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

export default function SignupPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { signup, currentUser, loading: authLoading, isAuthServiceAvailable, authServiceWarning } = useAuth(); 
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false); 

  useEffect(() => {
    if (!authLoading && currentUser && isAuthServiceAvailable) {
      router.push('/fleet-dashboard'); 
    }
  }, [currentUser, authLoading, router, isAuthServiceAvailable]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isAuthServiceAvailable) {
      toast({
        variant: "destructive",
        title: "Signup System Unavailable",
        description: authServiceWarning || "Cannot sign up due to a system configuration issue. Please check warnings or contact support.",
        duration: 7000,
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Passwords do not match",
        description: "Please ensure your passwords match.",
      });
      return;
    }
    if (password.length < 6) {
        toast({
            variant: "destructive",
            title: "Password Too Short",
            description: "Password should be at least 6 characters long.",
        });
        return;
    }

    setIsSubmitting(true);
    try {
      const userCredential = await signup(email, password);
      if (userCredential) {
        toast({
          title: "Signup Successful!",
          description: "Your account has been created. Redirecting...",
        });
        router.push('/fleet-dashboard'); 
      }
      // If userCredential is null, signup was blocked, toast already shown by AuthContext.
    } catch (error: any) {
      console.error("Signup Page Error:", error);
      let errorMessage = "An unknown error occurred during signup.";
      if (error.code) {
        switch (error.code) {
          case 'auth/email-already-in-use':
            errorMessage = "This email is already registered. Try logging in.";
            break;
          case 'auth/invalid-email':
            errorMessage = "The email address is not valid.";
            break;
          case 'auth/weak-password':
            errorMessage = "The password is too weak. Please choose a stronger password.";
            break;
          default:
             errorMessage = `Failed to create account: ${error.message || "Please try again or contact support."}`;
        }
      } else if (error.message) { 
         errorMessage = error.message;
      }
      toast({
        variant: "destructive",
        title: "Signup Error",
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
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
          <CardTitle className="text-3xl font-bold">Create Account</CardTitle>
          <CardDescription>
            Join TruckNet India to manage your transportation needs.
          </CardDescription>
        </CardHeader>

        {!isAuthServiceAvailable && authServiceWarning && (
           <div className="px-6 pb-4">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Important: Account Creation Offline</AlertTitle>
              <AlertDescription className="text-xs space-y-1">
                <p className="font-semibold">Account creation and other Firebase-dependent features are currently disabled.</p>
                <pre className="whitespace-pre-wrap bg-red-900/20 p-2 rounded-md text-destructive-foreground text-[10px] leading-tight">{authServiceWarning}</pre>
                <p className="mt-1">Please review the instructions above and in your browser console to resolve this environment setup issue.</p>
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
                type="email"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-input border-border focus:ring-primary"
                disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password (min. 6 characters)</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-input border-border focus:ring-primary"
                disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <Input
                id="confirm-password"
                type="password"
                placeholder="••••••••"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-input border-border focus:ring-primary"
                disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4 pt-2">
            <Button type="submit" className="w-full hover:shadow-md focus-visible:shadow-md transition-all duration-150 ease-in-out" disabled={isSubmitting || !isAuthServiceAvailable || authLoading}>
              {(isSubmitting || (authLoading && isAuthServiceAvailable)) ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <UserPlus className="mr-2 h-5 w-5" />}
              {(isSubmitting || (authLoading && isAuthServiceAvailable)) ? 'Creating Account...' : 'Sign Up'}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              By signing up, you agree to our <Link href="/terms" className="underline hover:text-primary">Terms of Service</Link> and <Link href="/privacy" className="underline hover:text-primary">Privacy Policy</Link>.
            </p>
          </CardFooter>
        </form>
      </Card>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link 
            href="/login" 
            className={cn(
                "font-semibold text-primary hover:underline",
                (!isAuthServiceAvailable || authLoading) && "pointer-events-none opacity-50"
            )}
            aria-disabled={!isAuthServiceAvailable || authLoading}
            tabIndex={(!isAuthServiceAvailable || authLoading) ? -1 : undefined}
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
