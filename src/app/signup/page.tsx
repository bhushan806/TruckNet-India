
// src/app/signup/page.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"; // Added Select
import { Truck, UserPlus, Loader2, AlertTriangle } from "lucide-react";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation';
import { useAuth, type UserRole } from "@/contexts/AuthContext"; 
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/useTranslation";

export default function SignupPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { signup, currentUser, loading: authLoading, isAuthServiceAvailable, authServiceWarning } = useAuth(); 
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>('driver'); // Default role to driver
  const [isSubmitting, setIsSubmitting] = useState(false); 

  useEffect(() => {
    if (!authLoading && currentUser && isAuthServiceAvailable) {
      // If user is already logged in and auth service is fine, redirect them
      router.push('/fleet-dashboard'); // Or a role-based redirect
    }
  }, [currentUser, authLoading, router, isAuthServiceAvailable]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isAuthServiceAvailable) {
      toast({
        variant: "destructive",
        title: t('signuppage.authOfflineTitle'), 
        description: authServiceWarning || t('signuppage.authOfflineDefaultWarning', {defaultValue: "Cannot sign up due to a system configuration issue. Please check warnings or contact support."}), 
        duration: 7000,
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({ variant: "destructive", title: t('signuppage.passwordsNoMatchError', { defaultValue: "Passwords do not match" }) }); 
      return;
    }
    if (password.length < 6) {
        toast({ variant: "destructive", title: t('signuppage.passwordTooShortErrorTitle', { defaultValue: "Password Too Short"}), description: t('signuppage.passwordTooShortErrorDesc', { defaultValue: "Password should be at least 6 characters long."}) }); 
        return;
    }
    if (!role) {
        toast({ variant: "destructive", title: "Role Required", description: "Please select a role for your account."});
        return;
    }

    setIsSubmitting(true);
    try {
      const userCredential = await signup(email, password, role); // Pass selected role to signup
      if (userCredential) {
        toast({
          title: t('signuppage.signupSuccessTitle', {defaultValue: "Signup Successful!"}), 
          description: t('signuppage.accountCreatedDesc', {defaultValue: "Your account has been created. Redirecting..."}), 
        });
        // Redirect based on role or to a generic dashboard
        if (role === 'driver') router.push('/driver-portal');
        else if (role === 'operator') router.push('/fleet-dashboard');
        else if (role === 'admin') router.push('/admin');
        else router.push('/homepage'); // Fallback
      }
    } catch (error: any) {
      console.error("Signup Page Error:", error);
      let errorMessage = t('signuppage.unknownSignupError', {defaultValue: "An unknown error occurred during signup."}); 
      if (error.code) {
        switch (error.code) {
          case 'auth/email-already-in-use':
            errorMessage = t('signuppage.emailInUseError', {defaultValue: "This email is already registered. Try logging in."}); 
            break;
          case 'auth/invalid-email':
            errorMessage = t('signuppage.invalidEmailError', {defaultValue: "The email address is not valid."}); 
            break;
          case 'auth/weak-password':
            errorMessage = t('signuppage.weakPasswordError', {defaultValue: "The password is too weak. Please choose a stronger password."}); 
            break;
          default:
             errorMessage = t('signuppage.defaultSignupFailedError', {message: error.message || "Please try again or contact support."}); 
        }
      } else if (error.message) { 
         errorMessage = error.message;
      }
      toast({
        variant: "destructive",
        title: t('signuppage.signupErrorTitle', {defaultValue: "Signup Error"}), 
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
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
          <CardTitle className="text-3xl font-bold">{t('signuppage.title')}</CardTitle>
          <CardDescription>
            {t('signuppage.description')}
          </CardDescription>
        </CardHeader>

        {!isAuthServiceAvailable && authServiceWarning && (
           <div className="px-6 pb-4">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>{t('signuppage.authOfflineTitle')}</AlertTitle>
              <AlertDescription className="text-xs space-y-1">
                <p className="font-semibold">{t('signuppage.authOfflineWarning1')}</p>
                 {/* Display the detailed warning, making it scrollable */}
                 <div className="font-mono bg-destructive/10 p-3 my-2 rounded-md text-destructive-foreground text-[11px] leading-snug whitespace-pre-wrap overflow-auto max-h-[200px] sm:max-h-[250px] md:max-h-[300px]">
                  {authServiceWarning}
                </div>
                <p className="mt-1">{t('signuppage.authOfflineWarning2')}</p>
              </AlertDescription>
            </Alert>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">{t('signuppage.emailLabel')}</Label>
              <Input
                id="email"
                type="email"
                placeholder={t('signuppage.emailPlaceholder')}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-input border-border focus:ring-primary"
                disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t('signuppage.passwordLabel')}</Label>
              <Input
                id="password"
                type="password"
                placeholder={t('signuppage.passwordPlaceholder')}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-input border-border focus:ring-primary"
                disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">{t('signuppage.confirmPasswordLabel')}</Label>
              <Input
                id="confirm-password"
                type="password"
                placeholder={t('signuppage.passwordPlaceholder')}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-input border-border focus:ring-primary"
                disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Select Role</Label>
              <Select 
                value={role || ''} 
                onValueChange={(value) => setRole(value as UserRole)}
                disabled={isSubmitting || !isAuthServiceAvailable || authLoading}
              >
                <SelectTrigger id="role" className="bg-input border-border focus:ring-primary">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="driver">Driver</SelectItem>
                  <SelectItem value="operator">Operator (Fleet Manager)</SelectItem>
                  {/* <SelectItem value="admin">Admin</SelectItem> */} 
                  {/* Admin role might be assigned manually for a pilot, or through a separate process */}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4 pt-2">
            <Button type="submit" className="w-full hover:shadow-md focus-visible:shadow-md transition-all duration-150 ease-in-out" disabled={isSubmitting || !isAuthServiceAvailable || authLoading}>
              {(isSubmitting || (authLoading && isAuthServiceAvailable)) ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <UserPlus className="mr-2 h-5 w-5" />}
              {(isSubmitting || (authLoading && isAuthServiceAvailable)) ? t('signuppage.submitButtonLoading') : t('signuppage.submitButton')}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              {t('signuppage.agreement', {
                termsLinkText: <Link href="/terms" className="underline hover:text-primary">{t('signuppage.termsLinkText')}</Link>,
                privacyLinkText: <Link href="/privacy" className="underline hover:text-primary">{t('signuppage.privacyLinkText')}</Link>
              })}
            </p>
          </CardFooter>
        </form>
      </Card>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        {t('signuppage.loginPrompt')}{' '}
        <Link 
            href="/login" 
            className={cn(
                "font-semibold text-primary hover:underline",
                (!isAuthServiceAvailable || authLoading) && "pointer-events-none opacity-50" // Also disable if auth is loading
            )}
            aria-disabled={!isAuthServiceAvailable || authLoading}
            tabIndex={(!isAuthServiceAvailable || authLoading) ? -1 : undefined}
        >
          {t('signuppage.loginLink')}
        </Link>
      </p>
    </div>
  );
}

    