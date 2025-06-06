
// src/app/login/page.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LogIn, Truck } from "lucide-react";
import Link from "next/link";
import React, { useState, useEffect } from "react"; // Added useEffect
import { useToast } from "@/hooks/use-toast"; 
import { useRouter } from 'next/navigation';

type UserRole = "owner" | "driver" | "customer";

export default function LoginPage() {
  const { toast } = useToast(); 
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole | "">("");

  useEffect(() => {
    const currentUserString = localStorage.getItem('truckNetCurrentUser');
    if (currentUserString) {
      try {
        const currentUser = JSON.parse(currentUserString);
        if (currentUser && currentUser.role) {
          toast({
            title: "Already Logged In",
            description: "Redirecting to your portal...",
            duration: 2500,
          });
          switch (currentUser.role) {
            case "owner":
              router.push('/fleet-dashboard');
              break;
            case "driver":
              router.push('/driver-portal');
              break;
            case "customer":
              router.push('/customer-portal');
              break;
            default:
              router.push('/homepage'); // Fallback if role is unexpected
          }
        }
      } catch (error) {
        console.error("Error processing current user from localStorage on login page:", error);
        // If there's an error (e.g., corrupted localStorage), let the user try to log in normally.
      }
    }
  }, [router, toast]); // Added router and toast to dependency array

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (!email) {
      toast({
        variant: "destructive",
        title: "Email is required",
        description: "Please enter your email address.",
        duration: 5000,
      });
      return;
    }
    if (!password) {
        toast({
          variant: "destructive",
          title: "Password is required",
          description: "Please enter your password.",
          duration: 5000,
        });
        return;
      }
    if (!role) {
      toast({
        variant: "destructive",
        title: "Role Required",
        description: "Please select your user type.",
        duration: 5000,
      });
      return;
    }

    try {
      const usersRaw = localStorage.getItem('truckNetUsers');
      const users: Array<{ email: string, password: string, role: UserRole }> = usersRaw ? JSON.parse(usersRaw) : [];

      const foundUser = users.find(user => user.email === email && user.password === password && user.role === role);

      if (foundUser) {
        localStorage.setItem('truckNetCurrentUser', JSON.stringify({ email: foundUser.email, role: foundUser.role }));
        toast({
          title: "Login Successful!",
          description: "Welcome back! Redirecting to your portal...", 
          duration: 2000, // Shortened duration as redirect happens fast
        });
        
        setEmail("");
        setPassword("");
        setRole("");
        event.currentTarget.reset();

        switch (foundUser.role) {
          case "owner":
            router.push('/fleet-dashboard');
            break;
          case "driver":
            router.push('/driver-portal');
            break;
          case "customer":
            router.push('/customer-portal');
            break;
          default:
            router.push('/homepage'); // Fallback
        }
      } else {
        const emailExists = users.find(user => user.email === email);
        if (emailExists) {
            toast({
                variant: "destructive",
                title: "Login Failed",
                description: "Incorrect password or role for this email. Please check your credentials and selected user type.",
                duration: 7000,
              });
        } else {
            toast({
                variant: "destructive",
                title: "Account Not Found",
                description: "No account found with this email. Please sign up if you're a new user.",
                duration: 7000, 
              });
        }
      }
    } catch (e) {
      console.error("Could not access localStorage or parse users", e);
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
            Access your dashboard. Select your user type.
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
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">User Type</Label>
              <Select value={role} onValueChange={(value) => setRole(value as UserRole)}>
                <SelectTrigger id="role" className="w-full bg-input border-border focus:ring-primary">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="owner">Owner (Fleet Manager)</SelectItem>
                  <SelectItem value="driver">Driver</SelectItem>
                  <SelectItem value="customer">Customer (Company)</SelectItem>
                </SelectContent>
              </Select>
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
