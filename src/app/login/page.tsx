
// src/app/login/page.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// Removed Select as role is not used for login directly with Firebase email/pass
import { LogIn, Truck, Loader2 } from "lucide-react";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast"; 
import { useRouter } from 'next/navigation';
import { useAuth } from "@/contexts/AuthContext"; // Import useAuth

// Removed UserRole type

export default function LoginPage() {
  const { toast } = useToast(); 
  const router = useRouter();
  const { login, currentUser, loading: authLoading } = useAuth(); // Get login function and auth state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false); // Local loading state for form submission

  useEffect(() => {
    if (!authLoading && currentUser) {
      toast({
        title: "Already Logged In",
        description: "Redirecting to your portal...",
        duration: 2500,
      });
      // Basic redirect, role-based redirect will be handled in portals or AppShell later
      router.push('/fleet-dashboard'); // Default redirect for now
    }
  }, [currentUser, authLoading, router, toast]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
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
      // Redirect will be handled by useEffect or specific portal logic after role integration
      // For now, let's push to a default page, or rely on AppShell for role-based routing
      // The useEffect above will also catch this state change.
      router.push('/fleet-dashboard'); // Or another appropriate default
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
            errorMessage = "Failed to login. Please check your credentials.";
        }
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

  if (authLoading) {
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
                disabled={isLoading}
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
                disabled={isLoading}
              />
            </div>
            {/* Role selection removed for this phase as Firebase Auth doesn't store roles directly */}
             <div className="flex items-center justify-between text-sm">
              <Link
                href="/forgot-password" // This page doesn't exist yet but link can remain
                className="text-muted-foreground hover:text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4 pt-2">
            <Button type="submit" className="w-full hover:shadow-md focus-visible:shadow-md transition-all duration-150 ease-in-out" disabled={isLoading || authLoading}>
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
        <Link href="/signup" className="font-semibold text-primary hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}
