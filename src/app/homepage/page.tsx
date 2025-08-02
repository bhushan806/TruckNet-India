
// src/app/homepage/page.tsx
"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, LayoutDashboard, UserCircle, Users, ArrowRight, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation"; // Import the global translation hook

export default function HomePage() {
  const { t, translationsLoading } = useTranslation(); // Use the global translation hook

  const features = [
    {
      titleKey: "homepage.aiAssistantTitle",
      descriptionKey: "homepage.aiAssistantDesc",
      icon: <Sparkles className="h-8 w-8 text-primary mb-3" />,
      href: "/",
      linkTextKey: "homepage.aiAssistantLink",
    },
    {
      titleKey: "homepage.ownerDashboardTitle",
      descriptionKey: "homepage.ownerDashboardDesc",
      icon: <LayoutDashboard className="h-8 w-8 text-primary mb-3" />,
      href: "/fleet-dashboard",
      linkTextKey: "homepage.ownerDashboardLink",
    },
    {
      titleKey: "homepage.driverPortalTitle",
      descriptionKey: "homepage.driverPortalDesc",
      icon: <UserCircle className="h-8 w-8 text-primary mb-3" />,
      href: "/driver-portal",
      linkTextKey: "homepage.driverPortalLink",
    },
    {
      titleKey: "homepage.customerPortalTitle",
      descriptionKey: "homepage.customerPortalDesc",
      icon: <Users className="h-8 w-8 text-primary mb-3" />,
      href: "/customer-portal",
      linkTextKey: "homepage.customerPortalLink",
    },
  ];

  if (translationsLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        {/* You can add a more sophisticated loader here if needed */}
        <p>{t('loading')}...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-accent/5 via-background to-background">
        <div className="container mx-auto px-6 text-center">
          <div className="flex justify-center items-center mb-6">
            <Truck className="h-16 w-16 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-primary tracking-tight mb-6">
            {t('homepage.pageTitle')}
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-10">
            {t('homepage.tagline')}
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-12">
            <Button asChild className="rounded-full px-6 py-3 text-base shadow-lg transition-shadow hover:shadow-xl w-full sm:w-auto md:px-8 md:py-4 md:text-lg">
              <Link href="/">{t('homepage.exploreAIButton')}</Link>
            </Button>
             <Button asChild variant="outline" className="rounded-full px-6 py-3 text-base shadow-lg transition-shadow hover:shadow-xl w-full sm:w-auto md:px-8 md:py-4 md:text-lg">
              <Link href="#features">{t('homepage.learnMoreButton')}</Link>
            </Button>
          </div>
           <div className="group relative aspect-[4/3] md:aspect-[16/7] w-full max-w-5xl mx-auto rounded-xl overflow-hidden shadow-2xl border border-border/50">
            <Image
              src="https://placehold.co/1200x525.png"
              alt="Modern fleet of trucks with digital interface overlay"
              fill
              style={{ objectFit: 'cover' }}
              data-ai-hint="trucks logistics"
              className="transform group-hover:scale-105 transition-transform duration-500 ease-in-out"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
             <div className="absolute bottom-4 left-4 md:bottom-6 md:left-6 p-4 bg-black/60 backdrop-blur-md rounded-lg text-white border border-white/20 transition-all duration-300 ease-in-out group-hover:bg-black/70 group-hover:backdrop-blur-lg group-hover:p-5 group-hover:border-accent">
                <h3 className="text-lg md:text-xl font-semibold">{t('homepage.modernFleetTitle')}</h3>
                <p className="text-xs md:text-sm">{t('homepage.modernFleetSubtitle')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-foreground mb-4">
            {t('homepage.featuresSectionTitle')}
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            {t('homepage.featuresSectionSubtitle')}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
              <Card key={feature.titleKey} className="flex flex-col overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 rounded-xl border-border hover:border-primary/40 group transform hover:-translate-y-1">
                <CardHeader className="items-center text-center bg-card p-6 rounded-t-xl">
                  {React.cloneElement(feature.icon, { className: "h-10 w-10 text-primary mb-4 transition-transform duration-300 group-hover:scale-110" })}
                  <CardTitle className="text-xl text-primary">{t(feature.titleKey)}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow p-6 text-center">
                  <CardDescription className="text-base text-muted-foreground mb-4">
                    {t(feature.descriptionKey)}
                  </CardDescription>
                </CardContent>
                <div className="p-6 pt-0 mt-auto">
                  <Link href={feature.href} className="flex items-center justify-center w-full">
                    <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors duration-300">
                        {t(feature.linkTextKey)} <ArrowRight className="ml-2 h-4 w-4" />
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
             <span className="ml-2 text-xl font-semibold text-foreground">{t('truckNetIndia')}</span>
          </div>
          <p className="text-muted-foreground text-sm">
            {t('homepage.footerText', { year: new Date().getFullYear().toString() })}
          </p>
          <div className="mt-4 space-x-4">
            <Link href="/terms" className="text-sm text-muted-foreground hover:text-primary hover:underline">{t('homepage.termsLink')}</Link>
            <Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary hover:underline">{t('homepage.privacyLink')}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
