// src/components/layout/FooterActions.tsx
"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

export function FooterActions() {
  const { t, changeLanguage, language: currentLanguage, translationsLoading } = useTranslation();

  return (
    <footer className="mt-auto py-6 border-t border-border bg-background/80">
      <div className="container mx-auto px-4 md:px-6 flex flex-col sm:flex-row items-center justify-center gap-4">
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-muted-foreground" />
          <span className="text-sm text-muted-foreground mr-1 hidden md:inline-block">{t('changeLanguage')}</span>
          <Button
              variant={currentLanguage === 'en' ? "default" : "outline"}
              size="sm"
              onClick={() => changeLanguage('en')}
              className="text-xs px-2 py-1 h-auto sm:px-3"
              disabled={translationsLoading}
          >
              {t('english')}
          </Button>
          <Button
              variant={currentLanguage === 'hi' ? "default" : "outline"}
              size="sm"
              onClick={() => changeLanguage('hi')}
              className="text-xs px-2 py-1 h-auto sm:px-3"
              disabled={translationsLoading}
          >
              {t('hindi')}
          </Button>
          <Button
              variant={currentLanguage === 'es' ? "default" : "outline"}
              size="sm"
              onClick={() => changeLanguage('es')}
              className="text-xs px-2 py-1 h-auto sm:px-3"
              disabled={translationsLoading}
          >
              {t('spanish')}
          </Button>
          <Button
              variant={currentLanguage === 'fr' ? "default" : "outline"}
              size="sm"
              onClick={() => changeLanguage('fr')}
              className="text-xs px-2 py-1 h-auto sm:px-3"
              disabled={translationsLoading}
          >
              {t('french')}
          </Button>
        </div>
      </div>
    </footer>
  );
}
