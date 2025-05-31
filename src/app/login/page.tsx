
// src/app/login/page.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Truck } from "lucide-react";
import Link from "next/link";
import React from "react";
import { useToast } from "@/hooks/use-toast"; 
import { useRouter } from 'next/navigation'; // Import useRouter

export default function LoginPage() {
  const { toast } = useToast(); 
  const router = useRouter(); // Initialize router

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    const emailInput = event.currentTarget.elements.namedItem('email') as HTMLInputElement | null;
    const enteredEmail = emailInput?.value;

    if (!enteredEmail) {
      toast({
        variant: "destructive",
        title: "Email is required",
        description: "Please enter your email address.",
        duration: 5000,
      });
      return;
    }

    try {
      const registeredUsersRaw = localStorage.getItem('registeredUsers');
      const registeredUsers: string[] = registeredUsersRaw ? JSON.parse(registeredUsersRaw) : [];

      if (registeredUsers.includes(enteredEmail)) {
        toast({
          title: "Login Successful!",
          description: "Welcome back! Redirecting...", 
          duration: 3000, // Shorter duration as redirect will happen
        });
        event.currentTarget.reset(); // Clear form
        router.push('/homepage'); // Redirect to homepage
      } else {
        toast({
          variant: "destructive",
          title: "Account Not Found",
          description: "No account found with this email. Please sign up if you're a new user.",
          duration: 7000, 
        });
      }
    } catch (e) {
      console.error("Could not access localStorage", e);
       toast({
        variant: "destructive",
        title: "Login Error",
        description: "Could not verify your account status. Please try again later.",
        duration: 7000,
      });
    }
  };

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
            Access your dashboard for Drivers, Owners, or Industrial clients.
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
                className="bg-input border-border focus:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                required
                className="bg-input border-border focus:ring-primary"
              />
            </div>
             <div className="flex items-center justify-between text-sm">
              <Link
                href="/forgot-password" 
                className="text-muted-foreground hover:text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4 pt-2">
            <Button type="submit" className="w-full hover:shadow-md focus-visible:shadow-md transition-all duration-150 ease-in-out">
              <LogIn className="mr-2 h-5 w-5" /> Login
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
