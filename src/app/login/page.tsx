// src/app/login/page.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Truck, Loader2, AlertTriangle, Settings, Briefcase, UserCircle, Users, User } from "lucide-react";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation';
import { useAuth } from "@/contexts/AuthContext";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/useTranslation";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
                    // This is a simple version, not a full code block highlighter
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
                Login is disabled until your Firebase connection is configured correctly.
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


export default function LoginPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { login, currentUser, loading: authLoading, isAuthServiceAvailable, authServiceWarning, userProfile } = useAuth();
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<string>('operator'); // State for selected role
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && currentUser && isAuthServiceAvailable) {
      toast({
        title: t('loginpage.alreadyLoggedInTitle', { defaultValue: "Already Logged In" }),
        description: t('loginpage.redirectingDesc', { defaultValue: "Redirecting to your dashboard..." }),
        duration: 2500,
      });
      
      const userRole = userProfile?.role;
      if (userRole === 'admin' || userRole === 'operator') router.push('/fleet-dashboard');
      else if (userRole === 'driver') router.push('/driver-portal');
      else if (userRole === 'customer') router.push('/customer-portal');
      else router.push('/homepage');
    }
  }, [currentUser, authLoading, router, toast, isAuthServiceAvailable, userProfile, t]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isAuthServiceAvailable) {
      toast({
        variant: "destructive",
        title: "Login Unavailable",
        description: "Please complete the Firebase setup instructions shown on this page.",
        duration: 7000,
      });
      return;
    }
    if (!email || !password) {
      toast({ variant: "destructive", title: "Credentials Required", description: "Please enter both email and password." });
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
      toast({
        title: t('loginpage.loginSuccessTitle', {defaultValue: "Login Successful!"}),
        description: t('loginpage.welcomeBackDesc', {defaultValue: "Welcome back! Redirecting..."}),
      });
      
      switch (role) {
        case 'operator':
          router.push('/fleet-dashboard');
          break;
        case 'driver':
          router.push('/driver-portal');
          break;
        case 'customer':
          router.push('/customer-portal');
          break;
        default:
          router.push('/homepage');
      }
    } catch (error: any) {
      console.error("Login Page Error:", error);
      toast({
        variant: "destructive",
        title: t('loginpage.loginFailedTitle', { defaultValue: "Login Failed"}),
        description: error.message || "Invalid credentials or server error.",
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
            <CardTitle className="text-3xl font-bold">{t('loginpage.title')}</CardTitle>
            <CardDescription>{t('loginpage.description')}</CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="role">Login As</Label>
                <Select value={role} onValueChange={setRole}>
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="operator">
                           <div className="flex items-center gap-2">
                            <Briefcase className="h-4 w-4 text-muted-foreground"/> Fleet Owner / Operator
                           </div>
                        </SelectItem>
                        <SelectItem value="driver">
                           <div className="flex items-center gap-2">
                            <UserCircle className="h-4 w-4 text-muted-foreground"/> Driver
                           </div>
                        </SelectItem>
                        <SelectItem value="customer">
                           <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-muted-foreground"/> Customer / Industry
                           </div>
                        </SelectItem>
                        <SelectItem value="other">
                           <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground"/> Other / New User
                           </div>
                        </SelectItem>
                    </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">{t('loginpage.emailLabel')}</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder={t('loginpage.emailPlaceholder')}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-input border-border focus:ring-primary"
                  disabled={isSubmitting}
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
                  disabled={isSubmitting}
                />
              </div>
              <div className="flex items-center justify-between text-sm">
                <Link
                  href="#"
                  className="text-muted-foreground hover:text-primary hover:underline"
                >
                  {t('loginpage.forgotPassword')}
                </Link>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4 pt-2">
              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <LogIn className="mr-2 h-5 w-5" />}
                {isSubmitting ? t('loginpage.submitButtonLoading') : t('loginpage.submitButton')}
              </Button>
            </CardFooter>
          </form>
        </Card>
        <p className="mt-8 text-center text-sm text-muted-foreground">
          {t('loginpage.signupPrompt')}{' '}
          <Link
            href="/signup"
            className="font-semibold text-primary hover:underline"
          >
            {t('loginpage.signupLink')}
          </Link>
        </p>
      </>
    )}
    </div>
  );
}
