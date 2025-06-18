
// src/app/homepage/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, LayoutDashboard, UserCircle, Users, ArrowRight, Truck, Globe } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

// Simple translation dictionary for demonstration
const translations = {
  en: {
    pageTitle: "Welcome to TruckNet India",
    tagline: "Your All-in-One Solution for Futuristic Transportation Management. Streamline operations, optimize routes, and empower your entire logistics ecosystem.",
    exploreAIButton: "Explore AI",
    learnMoreButton: "Learn More",
    modernFleetTitle: "Modern Fleet, Smart Solutions",
    modernFleetSubtitle: "Driving the future of logistics with cutting-edge technology.",
    featuresSectionTitle: "Powerful Features for Every Role",
    featuresSectionSubtitle: "TruckNet India provides specialized tools and portals to meet the unique needs of every stakeholder in the transportation lifecycle.",
    aiAssistantTitle: "AI Assistant",
    aiAssistantDesc: "Optimize routes, get insights, and enhance operational efficiency with our intelligent assistant.",
    aiAssistantLink: "Explore AI Tools",
    ownerDashboardTitle: "Owner Dashboard",
    ownerDashboardDesc: "Comprehensive overview of your fleet, financials, driver performance, and vehicle management.",
    ownerDashboardLink: "View Owner Dashboard",
    driverPortalTitle: "Driver Portal",
    driverPortalDesc: "Manage trips, track earnings, monitor safety scores, and access essential driver information.",
    driverPortalLink: "Access Driver Portal",
    customerPortalTitle: "Customer Portal",
    customerPortalDesc: "Track shipments, manage invoices, view order history, and book new transportation services.",
    customerPortalLink: "Go to Customer Portal",
    footerText: "© {year} TruckNet India. All rights reserved.",
    termsLink: "Terms of Service",
    privacyLink: "Privacy Policy",
    languageSwitcherLabel: "Change Language:",
    englishButton: "English",
    hindiButton: "हिन्दी",
  },
  hi: {
    pageTitle: "ट्रकनेट इंडिया में आपका स्वागत है",
    tagline: "भविष्यवादी परिवहन प्रबंधन के लिए आपका ऑल-इन-वन समाधान। परिचालन को सुव्यवस्थित करें, मार्गों का अनुकूलन करें, और अपने संपूर्ण लॉजिस्टिक्स पारिस्थितिकी तंत्र को सशक्त बनाएं।",
    exploreAIButton: "एआई उपकरण देखें",
    learnMoreButton: "और जानें",
    modernFleetTitle: "आधुनिक बेड़ा, स्मार्ट समाधान",
    modernFleetSubtitle: "अत्याधुनिक तकनीक के साथ लॉजिस्टिक्स के भविष्य को चलाना।",
    featuresSectionTitle: "प्रत्येक भूमिका के लिए शक्तिशाली सुविधाएँ",
    featuresSectionSubtitle: "ट्रकनेट इंडिया परिवहन जीवनचक्र में प्रत्येक हितधारक की अनूठी जरूरतों को पूरा करने के लिए विशेष उपकरण और पोर्टल प्रदान करता है।",
    aiAssistantTitle: "एआई सहायक",
    aiAssistantDesc: "हमारे बुद्धिमान सहायक के साथ मार्गों का अनुकूलन करें, अंतर्दृष्टि प्राप्त करें और परिचालन दक्षता बढ़ाएँ।",
    aiAssistantLink: "एआई उपकरण देखें",
    ownerDashboardTitle: "मालिक डैशबोर्ड",
    ownerDashboardDesc: "आपके बेड़े, वित्तीय, ड्राइवर प्रदर्शन और वाहन प्रबंधन का व्यापक अवलोकन।",
    ownerDashboardLink: "मालिक डैशबोर्ड देखें",
    driverPortalTitle: "ड्राइवर पोर्टल",
    driverPortalDesc: "यात्राओं का प्रबंधन करें, कमाई को ट्रैक करें, सुरक्षा स्कोर की निगरानी करें और आवश्यक ड्राइवर जानकारी तक पहुँचें।",
    driverPortalLink: "ड्राइवर पोर्टल तक पहुँचें",
    customerPortalTitle: "ग्राहक पोर्टल",
    customerPortalDesc: "शिपमेंट ट्रैक करें, चालान प्रबंधित करें, ऑर्डर इतिहास देखें और नई परिवहन सेवाओं की बुकिंग करें।",
    customerPortalLink: "ग्राहक पोर्टल पर जाएँ",
    footerText: "© {year} ट्रकनेट इंडिया। सर्वाधिकार सुरक्षित।",
    termsLink: "सेवा की शर्तें",
    privacyLink: "गोपनीयता नीति",
    languageSwitcherLabel: "भाषा बदलें:",
    englishButton: "English",
    hindiButton: "हिन्दी",
  }
};

export default function HomePage() {
  const [currentLanguage, setCurrentLanguage] = useState<'en' | 'hi'>('en');
  const t = translations[currentLanguage];

  const features = [
    {
      title: t.aiAssistantTitle,
      description: t.aiAssistantDesc,
      icon: <Sparkles className="h-8 w-8 text-primary mb-3" />,
      href: "/",
      linkText: t.aiAssistantLink,
    },
    {
      title: t.ownerDashboardTitle,
      description: t.ownerDashboardDesc,
      icon: <LayoutDashboard className="h-8 w-8 text-primary mb-3" />,
      href: "/fleet-dashboard",
      linkText: t.ownerDashboardLink,
    },
    {
      title: t.driverPortalTitle,
      description: t.driverPortalDesc,
      icon: <UserCircle className="h-8 w-8 text-primary mb-3" />,
      href: "/driver-portal",
      linkText: t.driverPortalLink,
    },
    {
      title: t.customerPortalTitle,
      description: t.customerPortalDesc,
      icon: <Users className="h-8 w-8 text-primary mb-3" />,
      href: "/customer-portal",
      linkText: t.customerPortalLink,
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Language Switcher Section */}
      <section className="py-3 bg-muted/50 border-b border-border">
        <div className="container mx-auto px-6 flex justify-end items-center gap-3">
            <Globe className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">{t.languageSwitcherLabel}</span>
            <Button 
                variant={currentLanguage === 'en' ? "default" : "outline"} 
                size="sm" 
                onClick={() => setCurrentLanguage('en')}
                className="text-xs px-3 py-1 h-auto"
            >
                {t.englishButton}
            </Button>
            <Button 
                variant={currentLanguage === 'hi' ? "default" : "outline"} 
                size="sm" 
                onClick={() => setCurrentLanguage('hi')}
                className="text-xs px-3 py-1 h-auto"
            >
                {t.hindiButton}
            </Button>
        </div>
      </section>

      {/* Hero Section */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-accent/5 via-background to-background">
        <div className="container mx-auto px-6 text-center">
          <div className="flex justify-center items-center mb-6">
            <Truck className="h-16 w-16 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-primary tracking-tight mb-6">
            {t.pageTitle}
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-10">
            {t.tagline}
          </p>
          <div className="flex justify-center items-center gap-4 mb-12">
            <Button asChild size="lg" className="text-lg px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-shadow">
              <Link href="/">{t.exploreAIButton}</Link>
            </Button>
             <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-shadow">
              <Link href="#features">{t.learnMoreButton}</Link>
            </Button>
          </div>
           <div className="group relative aspect-[16/7] w-full max-w-5xl mx-auto rounded-xl overflow-hidden shadow-2xl border border-border/50">
            <Image
              src="https://placehold.co/1200x525.png"
              alt="Modern fleet of trucks with digital interface overlay"
              layout="fill"
              objectFit="cover"
              data-ai-hint="trucks logistics"
              className="transform group-hover:scale-105 transition-transform duration-500 ease-in-out"
              priority 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
             <div className="absolute bottom-6 left-6 p-4 bg-black/60 backdrop-blur-md rounded-lg text-white transition-all duration-300 ease-in-out group-hover:bg-black/70 group-hover:backdrop-blur-lg group-hover:p-5 group-hover:border-2 group-hover:border-accent">
                <h3 className="text-xl font-semibold">{t.modernFleetTitle}</h3>
                <p className="text-sm">{t.modernFleetSubtitle}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-foreground mb-4">
            {t.featuresSectionTitle}
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            {t.featuresSectionSubtitle}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
              <Card key={feature.title} className="flex flex-col overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 rounded-xl border-border hover:border-primary/40 group transform hover:-translate-y-1">
                <CardHeader className="items-center text-center bg-card p-6 rounded-t-xl">
                  {React.cloneElement(feature.icon, { className: "h-10 w-10 text-primary mb-4 transition-transform duration-300 group-hover:scale-110" })}
                  <CardTitle className="text-xl text-primary">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow p-6 text-center">
                  <CardDescription className="text-base text-muted-foreground mb-4">
                    {feature.description}
                  </CardDescription>
                </CardContent>
                <div className="p-6 pt-0 mt-auto">
                  <Link href={feature.href} className="flex items-center justify-center w-full">
                    <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors duration-300">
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
            {t.footerText.replace('{year}', new Date().getFullYear().toString())}
          </p>
          <div className="mt-4 space-x-4">
            <Link href="/terms" className="text-sm text-muted-foreground hover:text-primary hover:underline">{t.termsLink}</Link>
            <Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary hover:underline">{t.privacyLink}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
