
// src/app/homepage/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, LayoutDashboard, UserCircle, Users, ArrowRight, Truck, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  const router = useRouter();
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    const currentUserString = localStorage.getItem('truckNetCurrentUser');
    if (!currentUserString) {
      router.push('/login');
    } else {
      setIsLoadingAuth(false);
    }
  }, [router]);
  
  const features = [
    {
      title: "AI Assistant",
      description: "Optimize routes, get insights, and enhance operational efficiency with our intelligent assistant.",
      icon: <Sparkles className="h-8 w-8 text-primary mb-3" />,
      href: "/",
      linkText: "Explore AI Tools",
    },
    {
      title: "Owner Dashboard",
      description: "Comprehensive overview of your fleet, financials, driver performance, and vehicle management.",
      icon: <LayoutDashboard className="h-8 w-8 text-primary mb-3" />,
      href: "/fleet-dashboard",
      linkText: "View Owner Dashboard",
    },
    {
      title: "Driver Portal",
      description: "Manage trips, track earnings, monitor safety scores, and access essential driver information.",
      icon: <UserCircle className="h-8 w-8 text-primary mb-3" />,
      href: "/driver-portal",
      linkText: "Access Driver Portal",
    },
    {
      title: "Customer Portal",
      description: "Track shipments, manage invoices, view order history, and book new transportation services.",
      icon: <Users className="h-8 w-8 text-primary mb-3" />,
      href: "/customer-portal",
      linkText: "Go to Customer Portal",
    },
  ];

  if (isLoadingAuth) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading Homepage...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary/10 via-background to-background">
        <div className="container mx-auto px-6 text-center">
          <div className="flex justify-center items-center mb-6">
            <Truck className="h-16 w-16 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-primary tracking-tight mb-6">
            Welcome to TruckNet India
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-10">
            Your All-in-One Solution for Futuristic Transportation Management. Streamline operations, optimize routes, and empower your entire logistics ecosystem.
          </p>
          <div className="flex justify-center items-center gap-4 mb-12">
            <Button asChild size="lg" className="text-lg px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-shadow">
              <Link href="/">Explore AI</Link>
            </Button>
             <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-shadow">
              <Link href="#features">Learn More</Link>
            </Button>
          </div>
           <div className="group relative aspect-[16/7] w-full max-w-5xl mx-auto rounded-xl overflow-hidden shadow-2xl border border-border">
            <Image
              src="https://placehold.co/1200x525.png"
              alt="Modern fleet of trucks with digital interface overlay"
              layout="fill"
              objectFit="cover"
              data-ai-hint="trucks logistics"
              className="transform group-hover:scale-105 transition-transform duration-500 ease-in-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
             <div className="absolute bottom-6 left-6 p-4 bg-black/50 backdrop-blur-sm rounded-lg text-white transition-all duration-300 ease-in-out group-hover:bg-black/60 group-hover:backdrop-blur-md group-hover:p-5 group-hover:border-2 group-hover:border-primary">
                <h3 className="text-xl font-semibold">Modern Fleet, Smart Solutions</h3>
                <p className="text-sm">Driving the future of logistics with cutting-edge technology.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-foreground mb-4">
            Powerful Features for Every Role
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            TruckNet India provides specialized tools and portals to meet the unique needs of every stakeholder in the transportation lifecycle.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
              <Card key={feature.title} className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 rounded-xl border-border hover:border-primary/50">
                <CardHeader className="items-center text-center bg-card p-6">
                  {feature.icon}
                  <CardTitle className="text-xl text-primary">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow p-6 text-center">
                  <CardDescription className="text-base text-muted-foreground mb-4">
                    {feature.description}
                  </CardDescription>
                </CardContent>
                <div className="p-6 pt-0 mt-auto">
                  <Link href={feature.href} className="flex items-center justify-center w-full">
                    <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary/10 hover:text-primary">
                        {feature.linkText} <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-muted border-t border-border">
        <div className="container mx-auto px-6 text-center">
          <div className="flex justify-center items-center mb-4">
            <Truck className="h-8 w-8 text-primary" />
             <span className="ml-2 text-xl font-semibold text-foreground">TruckNet India</span>
          </div>
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} TruckNet India. All rights reserved.
          </p>
          <div className="mt-4 space-x-4">
            <Link href="/terms" className="text-sm text-muted-foreground hover:text-primary hover:underline">Terms of Service</Link>
            <Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary hover:underline">Privacy Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
