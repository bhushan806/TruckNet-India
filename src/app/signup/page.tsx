
// src/app/signup/page.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Truck, UserPlus, Loader2, AlertTriangle } from "lucide-react";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation';
import { useAuth, type UserRole } from "@/contexts/AuthContext";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/useTranslation";
import { Separator } from "@/components/ui/separator";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

// Simple markdown-to-React converter for the setup instructions
const SimpleMarkdown: React.FC<{ text: string }> = ({ text }) => {
    return (
        <>
            {text.split('\n').map((line, index) => {
                if (line.startsWith('## ')) {
                    return <h2 key={index} className="text-xl font-semibold mt-4 mb-2">{line.substring(3)}</h2>;
                }
                if (line.startsWith('**Step')) {
                    return <h3 key={index} className="text-lg font-semibold mt-3 mb-1">{line.replace(/\*\*/g, '')}</h3>;
                }
                if (line.startsWith('- ')) {
                    return <p key={index} className="ml-4 mb-1 text-sm">&bull; {line.substring(2)}</p>;
                }
                if (line.startsWith('```')) {
                    return <pre key={index} className="bg-muted p-2 rounded-md text-xs my-2 whitespace-pre-wrap"><code>{line.substring(3, line.length - 3).trim()}</code></pre>;
                }
                 if (line.trim() === '') {
                    return <br key={index} />;
                }
                return <p key={index} className="text-sm mb-2">{line}</p>;
            })}
        </>
    );
};

const FirebaseSetupGuide: React.FC<{ warningText: string }> = ({ warningText }) => (
    <Card className="w-full max-w-2xl shadow-lg">
        <CardHeader>
            <CardTitle className="text-2xl font-bold text-destructive flex items-center gap-2">
                <AlertTriangle className="h-6 w-6"/> Action Required: Setup Firebase
            </CardTitle>
            <CardDescription>
                Signup is disabled until your Firebase connection is configured correctly.
            </CardDescription>
        </CardHeader>
        <Separator/>
        <CardContent className="pt-6 text-card-foreground">
             <div className="prose prose-sm max-w-none">
                <SimpleMarkdown text={warningText} />
            </div>
        </CardContent>
    </Card>
);

const signupFormSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address."}),
  password: z.string().min(6, { message: "Password must be at least 6 characters."}),
  confirmPassword: z.string(),
  role: z.enum(['customer', 'driver'], { required_error: "Please select a role." }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type SignupFormValues = z.infer<typeof signupFormSchema>;

export default function SignupPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { signup, currentUser, loading: authLoading, isAuthServiceAvailable, authServiceWarning } = useAuth();
  const { t } = useTranslation();

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupFormSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      role: "customer",
    },
  });


  useEffect(() => {
    if (!authLoading && currentUser && isAuthServiceAvailable) {
      router.push('/homepage');
    }
  }, [currentUser, authLoading, router, isAuthServiceAvailable]);

  const handleSubmit: SubmitHandler<SignupFormValues> = async (data) => {
    if (!isAuthServiceAvailable) {
      toast({
        variant: "destructive",
        title: "Signup Unavailable",
        description: "Please complete the Firebase setup instructions.",
        duration: 7000,
      });
      return;
    }
    
    form.clearErrors(); // Clear previous errors

    try {
      await signup(data.email, data.password, data.role as UserRole); 
      toast({
        title: t('signuppage.signupSuccessTitle'),
        description: t('signuppage.accountCreatedDesc'),
      });
      router.push('/homepage');
    } catch (error: any) {
      console.error("Signup Page Error:", error);
      if (error.code === 'auth/email-already-in-use') {
        toast({
            variant: "destructive",
            title: "Email Already in Use",
            description: "An account with this email already exists. Please try logging in.",
        });
      } else {
        toast({
          variant: "destructive",
          title: t('signuppage.signupErrorTitle'),
          description: error.message || "Could not create account.",
        });
      }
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
      
      {!isAuthServiceAvailable && authServiceWarning ? (
        <FirebaseSetupGuide warningText={authServiceWarning} />
      ) : (
        <>
          <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="space-y-2 text-center">
              <div className="flex justify-center items-center mb-4 gap-2">
                <Truck className="h-10 w-10 text-primary" />
                <span className="text-2xl font-bold text-primary">{t('truckNetIndia')}</span>
              </div>
              <CardTitle className="text-3xl font-bold">{t('signuppage.title')}</CardTitle>
              <CardDescription>{t('signuppage.description')}</CardDescription>
            </CardHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit, (errors) => console.log(errors))}>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('signuppage.emailLabel')}</FormLabel>
                        <FormControl>
                          <Input placeholder={t('signuppage.emailPlaceholder')} {...field} disabled={form.formState.isSubmitting} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('signuppage.passwordLabel')}</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder={t('signuppage.passwordPlaceholder')} {...field} disabled={form.formState.isSubmitting} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('signuppage.confirmPasswordLabel')}</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder={t('signuppage.passwordPlaceholder')} {...field} disabled={form.formState.isSubmitting} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('signuppage.roleLabel')}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={form.formState.isSubmitting}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t('signuppage.rolePlaceholder')} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="customer">{t('signuppage.roleCustomer')}</SelectItem>
                            <SelectItem value="driver">{t('signuppage.roleDriver')}</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter className="flex flex-col gap-4 pt-2">
                  <Button type="submit" className="w-full" disabled={form.formState.isSubmitting || !isAuthServiceAvailable || authLoading}>
                    {(form.formState.isSubmitting || authLoading) ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <UserPlus className="mr-2 h-5 w-5" />}
                    {form.formState.isSubmitting ? t('signuppage.submitButtonLoading') : t('signuppage.submitButton')}
                  </Button>
                  <p className="text-xs text-center text-muted-foreground px-4">
                    By creating an account, you agree to our{' '}
                    <Link href="/terms" className="underline hover:text-primary">Terms of Service</Link>
                    {' '}and{' '}
                    <Link href="/privacy" className="underline hover:text-primary">Privacy Policy</Link>.
                  </p>
                </CardFooter>
              </form>
            </Form>
          </Card>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            {t('signuppage.loginPrompt')}{' '}
            <Link
                href="/login"
                className={cn(
                    "font-semibold text-primary hover:underline",
                    (!isAuthServiceAvailable || authLoading) && "pointer-events-none opacity-50"
                )}
                aria-disabled={!isAuthServiceAvailable || authLoading}
            >
              {t('signuppage.loginLink')}
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
