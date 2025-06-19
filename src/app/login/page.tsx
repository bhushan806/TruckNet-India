
// src/app/login/page.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Truck, Loader2, AlertTriangle } from "lucide-react";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast"; 
import { useRouter } from 'next/navigation';
import { useAuth } from "@/contexts/AuthContext"; 
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/useTranslation"; // Import useTranslation

export default function LoginPage() {
  const { toast } = useToast(); 
  const router = useRouter();
  const { login, currentUser, loading: authLoading, isAuthServiceAvailable, authServiceWarning } = useAuth(); 
  const { t } = useTranslation(); // Use the translation hook
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false); 

  useEffect(() => {
    if (!authLoading && currentUser && isAuthServiceAvailable) {
      toast({
        title: t('loginpage.alreadyLoggedInTitle', { defaultValue: "Already Logged In" }),
        description: t('loginpage.redirectingDesc', { defaultValue: "Redirecting to your portal..." }),
        duration: 2500,
      });
      // Determine redirect based on role or fallback
      const userRole = useAuth().userProfile?.role;
      if (userRole === 'driver') router.push('/driver-portal');
      else if (userRole === 'operator') router.push('/fleet-dashboard');
      else if (userRole === 'admin') router.push('/admin');
      else router.push('/homepage'); // Default fallback
    }
  }, [currentUser, authLoading, router, toast, isAuthServiceAvailable, t]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (!isAuthServiceAvailable) {
      toast({
        variant: "destructive",
        title: t('loginpage.authOfflineTitle'), 
        description: authServiceWarning || t('loginpage.authOfflineDefaultWarning', {defaultValue: "Cannot log in due to a system configuration issue. Please check warnings or contact support."}), 
        duration: 7000,
      });
      return;
    }

    if (!email) {
      toast({ variant: "destructive", title: t('loginpage.emailRequiredError', {defaultValue: "Email is required"}) }); 
      return;
    }
    if (!password) {
        toast({ variant: "destructive", title: t('loginpage.passwordRequiredError', { defaultValue: "Password is required" }) }); 
        return;
      }

    setIsSubmitting(true);
    try {
      const userCredential = await login(email, password);
      if (userCredential) { 
        toast({
          title: t('loginpage.loginSuccessTitle', {defaultValue: "Login Successful!"}), 
          description: t('loginpage.welcomeBackDesc', {defaultValue: "Welcome back! Redirecting..."}),  
        });
        // Redirect logic already handled in useEffect
      }
      // If login returns null (e.g., service unavailable, though checked above), it might not throw.
      // However, Firebase's signInWithEmailAndPassword typically throws for auth errors.
    } catch (error: any) {
      console.error("Login Page Error:", error);
      let errorMessage = t('loginpage.unknownLoginError', {defaultValue: "An unknown error occurred during login."}); 
      if (error.code) {
        switch (error.code) {
          case 'auth/user-not-found':
          case 'auth/wrong-password':
          case 'auth/invalid-credential': // Common error code for bad email/password
            errorMessage = t('loginpage.invalidCredentialsError', { defaultValue: "Invalid email or password. Please check your credentials and try again."}); 
            break;
          case 'auth/invalid-email':
            errorMessage = t('loginpage.invalidEmailError', { defaultValue: "The email address is not valid. Please enter a correctly formatted email."}); 
            break;
          case 'auth/too-many-requests':
            errorMessage = t('loginpage.tooManyRequestsError', {defaultValue: "Access to this account has been temporarily disabled due to many failed login attempts. You can immediately restore it by resetting your password or you can try again later."}); 
            break;
          case 'auth/network-request-failed':
            errorMessage = t('loginpage.networkError', {defaultValue: "A network error occurred. Please check your internet connection and try again."}); 
            break;
          default:
            // Use a more generic message if specific code is not handled, including the original error message if available.
            errorMessage = t('loginpage.defaultLoginFailedError', {message: error.message || "An unexpected error occurred. Please try again or contact support."});
        }
      } else if (error.message) { // Fallback if no error.code but error.message exists
         errorMessage = error.message;
      }
      toast({
        variant: "destructive",
        title: t('loginpage.loginFailedTitle', { defaultValue: "Login Failed"}), 
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Show loading spinner only if auth service is expected to be available
  if (authLoading && isAuthServiceAvailable) { 
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loading')}...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center items-center mb-4 gap-2">
            <Truck className="h-10 w-10 text-primary" />
            <span className="text-2xl font-bold text-primary">{t('truckNetIndia')}</span>
          </div>
          <CardTitle className="text-3xl font-bold">{t('loginpage.title')}</CardTitle>
          <CardDescription>
            {t('loginpage.description')}
          </CardDescription>
        </CardHeader>
        
        {/* Display warning if Firebase is not configured */}
        {!isAuthServiceAvailable && authServiceWarning && (
          <div className="px-6 pb-4">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>{t('loginpage.authOfflineTitle')}</AlertTitle>
              <AlertDescription className="text-xs">
                <p className="font-semibold mb-2">{t('loginpage.authOfflineWarning1')}</p>
                {/* Display the detailed warning, making it scrollable if too long */}
                <div className="font-mono bg-destructive/10 p-3 my-2 rounded-md text-destructive-foreground text-[11px] leading-snug whitespace-pre-wrap overflow-auto max-h-[200px] sm:max-h-[250px] md:max-h-[300px]">
                  {authServiceWarning}
                </div>
                <p className="mt-2">{t('loginpage.authOfflineWarning2')}</p>
              </AlertDescription>
            </Alert>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">{t('loginpage.emailLabel')}</Label>
              <Input
                id="email"
                name="email" // Good practice for forms, though not strictly necessary with React state
                type="email"
                placeholder={t('loginpage.emailPlaceholder')}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-input border-border focus:ring-primary"
                disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
                aria-disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t('loginpage.passwordLabel')}</Label>
              <Input
                id="password"
                type="password"
                placeholder={t('loginpage.passwordPlaceholder')}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-input border-border focus:ring-primary"
                disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
                aria-disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
              />
            </div>
             <div className="flex items-center justify-between text-sm">
              <Link
                href="/forgot-password" // Assuming you might add this page later
                className={cn(
                  "text-muted-foreground hover:text-primary hover:underline",
                  (!isAuthServiceAvailable || authLoading || isSubmitting) && "pointer-events-none opacity-50"
                )}
                aria-disabled={!isAuthServiceAvailable || authLoading || isSubmitting}
                tabIndex={(!isAuthServiceAvailable || authLoading || isSubmitting) ? -1 : undefined}
              >
                {t('loginpage.forgotPassword')}
              </Link>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4 pt-2">
            <Button 
              type="submit" 
              className="w-full hover:shadow-md focus-visible:shadow-md transition-all duration-150 ease-in-out" 
              disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
              aria-disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
            >
              {(isSubmitting || (authLoading && isAuthServiceAvailable)) ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <LogIn className="mr-2 h-5 w-5" />}
              {(isSubmitting || (authLoading && isAuthServiceAvailable)) ? t('loginpage.submitButtonLoading') : t('loginpage.submitButton')}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              {t('loginpage.agreement', {
                  termsLinkText: <Link href="/terms" className="underline hover:text-primary">{t('loginpage.termsLinkText')}</Link>,
                  privacyLinkText: <Link href="/privacy" className="underline hover:text-primary">{t('loginpage.privacyLinkText')}</Link>
              })}
            </p>
          </CardFooter>
        </form>
      </Card>
       <p className="mt-8 text-center text-sm text-muted-foreground">
        {t('loginpage.signupPrompt')}{' '}
        <Link 
          href="/signup" 
          className={cn(
            "font-semibold text-primary hover:underline",
            (!isAuthServiceAvailable || authLoading || isSubmitting) && "pointer-events-none opacity-50"
          )}
          aria-disabled={!isAuthServiceAvailable || authLoading || isSubmitting}
          tabIndex={(!isAuthServiceAvailable || authLoading || isSubmitting) ? -1 : undefined}
        >
          {t('loginpage.signupLink')}
        </Link>
      </p>
    </div>
  );
}

    