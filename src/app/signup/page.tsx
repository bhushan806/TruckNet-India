
// src/app/signup/page.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// Select is removed as role selection is deferred
import { Truck, UserPlus, Loader2 } from "lucide-react";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation';
import { useAuth } from "@/contexts/AuthContext"; // Import useAuth

// UserRole type removed as it's not used in this simplified phase

export default function SignupPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { signup, currentUser, loading: authLoading } = useAuth(); // Get signup from useAuth
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false); // Local loading state for form submission
  // Role state removed

  useEffect(() => {
    if (!authLoading && currentUser) {
      router.push('/fleet-dashboard'); // Redirect if already logged in
    }
  }, [currentUser, authLoading, router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Passwords do not match",
        description: "Please ensure your passwords match.",
      });
      return;
    }
    // Basic password strength (length) check
    if (password.length < 6) {
        toast({
            variant: "destructive",
            title: "Password Too Short",
            description: "Password should be at least 6 characters long.",
        });
        return;
    }

    setIsLoading(true);
    try {
      await signup(email, password);
      // Upon successful Firebase signup, user is automatically logged in.
      // We'll create the user profile in Firestore (with role) in a subsequent step.
      toast({
        title: "Signup Successful!",
        description: "Your account has been created. Redirecting...",
      });
      router.push('/fleet-dashboard'); // Redirect to a default page after signup
    } catch (error: any) {
      console.error("Firebase Signup Error:", error);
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
            errorMessage = "Failed to create account. Please try again.";
        }
      }
      toast({
        variant: "destructive",
        title: "Signup Error",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  if (authLoading && !currentUser) { // Show loading only if not already authenticated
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
          <CardTitle className="text-3xl font-bold">Create Account</CardTitle>
          <CardDescription>
            Join TruckNet India to manage your transportation needs.
          </CardDescription>
        </CardHeader>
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
                disabled={isLoading}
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
                disabled={isLoading}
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
                disabled={isLoading}
              />
            </div>
            {/* Role selection temporarily removed - will be added back with Firestore user profiles */}
          </CardContent>
          <CardFooter className="flex flex-col gap-4 pt-2">
            <Button type="submit" className="w-full hover:shadow-md focus-visible:shadow-md transition-all duration-150 ease-in-out" disabled={isLoading || authLoading}>
              {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <UserPlus className="mr-2 h-5 w-5" />}
              {isLoading ? 'Creating Account...' : 'Sign Up'}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              By signing up, you agree to our <Link href="/terms" className="underline hover:text-primary">Terms of Service</Link> and <Link href="/privacy" className="underline hover:text-primary">Privacy Policy</Link>.
            </p>
          </CardFooter>
        </form>
      </Card>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
