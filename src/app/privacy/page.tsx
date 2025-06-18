// src/app/privacy/page.tsx
"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";

export default function PrivacyPolicyPage() {
  const { t } = useTranslation();

  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8 max-w-4xl space-y-8">
      <div>
        <Button variant="outline" size="sm" asChild className="mb-6">
          <Link href="/homepage">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t('privacy.backToHome')}
          </Link>
        </Button>
        <div className="flex items-center gap-3 mb-2">
            <ShieldCheck className="h-8 w-8 text-primary" />
            <h1 className="text-3xl md:text-4xl font-bold text-primary">
            {t('privacy.pageTitle')}
            </h1>
        </div>
        <p className="text-muted-foreground text-lg">
          {t('privacy.pageDescription')}
        </p>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl">{t('privacy.contentTitle')}</CardTitle>
          <CardDescription>{t('privacy.lastUpdated', { date: "July 29, 2024" })}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 text-foreground/90 leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-accent mb-2">{t('privacy.section1Title')}</h2>
            <p>{t('privacy.section1Content.p1')}</p>
            <p className="mt-2">{t('privacy.section1Content.p2')}</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-accent mb-2">{t('privacy.section2Title')}</h2>
            <p>{t('privacy.section2Content.p1')}</p>
            <ul className="list-disc list-inside mt-2 space-y-1 pl-4">
              <li>{t('privacy.section2Content.listItem1')}</li>
              <li>{t('privacy.section2Content.listItem2')}</li>
              <li>{t('privacy.section2Content.listItem3')}</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-accent mb-2">{t('privacy.section3Title')}</h2>
            <p>{t('privacy.section3Content.p1')}</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-accent mb-2">{t('privacy.section4Title')}</h2>
            <p>{t('privacy.section4Content.p1')}</p>
          </section>

          <section>
            <p className="mt-6 text-sm text-muted-foreground">
              {t('privacy.contactUs')}
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
