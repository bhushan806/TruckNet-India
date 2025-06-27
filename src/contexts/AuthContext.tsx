
// src/contexts/AuthContext.tsx
"use client";

import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  User,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type UserCredential
} from 'firebase/auth';
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth as firebaseAuthModule, db, isFirebaseEffectivelyEnabled, firebaseConfigurationWarning as initialFirebaseConfigWarning } from '@/lib/firebase';
import { useToast } from "@/hooks/use-toast";
import { Loader2, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";


// --- Error Display Components ---

// Simple markdown-to-React converter for the setup instructions
const SimpleMarkdown: React.FC<{ text: string }> = ({ text }) => {
    return (
        <>
            {text.split('\n').map((line, index) => {
                line = line.trim();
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

// A full-screen guide component to show when a critical connection error occurs
const FirebaseSetupGuide: React.FC<{ warningText: string; guideText: string }> = ({ warningText, guideText }) => {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
            <Card className="w-full max-w-2xl shadow-lg">
                <CardHeader>
                    <CardTitle className="text-2xl font-bold text-destructive flex items-center gap-2">
                        <AlertTriangle className="h-6 w-6"/> Database Connection Failed
                    </CardTitle>
                    <CardDescription>
                        The app could not connect to Firestore. Please follow the setup guide below.
                    </CardDescription>
                </CardHeader>
                <Separator/>
                <CardContent className="pt-6 text-card-foreground">
                     <div className="prose prose-sm max-w-none">
                        <p className="text-base font-semibold text-destructive mb-4">{warningText}</p>
                        <SimpleMarkdown text={guideText} />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};


// --- Auth Context ---

export type UserRole = 'admin' | 'operator' | 'driver' | 'customer' | null;

export interface UserProfile {
  uid: string;
  email: string | null;
  role: UserRole;
  displayName?: string;
}

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserCredential | null>;
  signup: (email: string, password: string, role: UserRole) => Promise<UserCredential | null>;
  logout: () => Promise<void>;
  isAuthServiceAvailable: boolean;
  authServiceWarning: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [dbConnectionError, setDbConnectionError] = useState<string | null>(null);
  const { toast } = useToast();

  const authServiceWarning = isFirebaseEffectivelyEnabled ? null : initialFirebaseConfigWarning;
  const isAuthServiceAvailable = isFirebaseEffectivelyEnabled;

  useEffect(() => {
    if (!isAuthServiceAvailable || !firebaseAuthModule) {
      setCurrentUser(null);
      setUserProfile(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(firebaseAuthModule, async (user) => {
      if (user && db) {
        const userDocRef = doc(db, "users", user.uid);
        try {
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
                setUserProfile(userDoc.data() as UserProfile);
            } else {
                const newUserProfile: UserProfile = {
                    uid: user.uid,
                    email: user.email,
                    role: 'customer',
                    displayName: user.email?.split('@')[0] || 'New User',
                };
                await setDoc(userDocRef, newUserProfile);
                setUserProfile(newUserProfile);
            }
            setCurrentUser(user);
            setDbConnectionError(null); // Clear any previous error on success
        } catch (error: any) {
            console.error("Critical Firestore Error:", error);
            if (error.code === 'unavailable') {
                setDbConnectionError("The app can't connect to the Firestore database. This usually means the database hasn't been created yet in your Firebase project.");
            } else if (error.code === 'permission-denied') {
                setDbConnectionError("The app connected, but was blocked by security rules. Ensure Firestore is in 'test mode' for now.");
            } else {
                setDbConnectionError(`An unexpected database error occurred: ${error.message}`);
            }
            setUserProfile(null);
            setCurrentUser(null);
        }
      } else {
        setUserProfile(null);
        setCurrentUser(null);
      }
      setLoading(false);
    }, (error) => {
      console.error("[AuthContext] onAuthStateChanged error:", error);
      toast({
        variant: "destructive",
        title: "Authentication State Error",
        description: "Could not determine authentication state.",
      });
      setCurrentUser(null);
      setUserProfile(null);
      setLoading(false);
    });

    return unsubscribe;
  }, [isAuthServiceAvailable, toast]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Initializing Application...</p>
      </div>
    );
  }

  // If a database connection error is detected, halt the app and show the guide.
  if (dbConnectionError) {
    return <FirebaseSetupGuide warningText={dbConnectionError} guideText={initialFirebaseConfigWarning} />;
  }

  const login = async (email: string, password: string): Promise<UserCredential | null> => {
    if (!isAuthServiceAvailable || !firebaseAuthModule) {
       toast({
        variant: "destructive",
        title: "Login Unavailable",
        description: "Firebase is not configured. Please follow the setup instructions.",
      });
      return null;
    }
    return signInWithEmailAndPassword(firebaseAuthModule, email, password);
  };

  const signup = async (email: string, password: string, role: UserRole): Promise<UserCredential | null> => {
    if (!isAuthServiceAvailable || !firebaseAuthModule || !db) {
       toast({
        variant: "destructive",
        title: "Signup Unavailable",
        description: "Firebase is not configured. Please follow the setup instructions.",
      });
      return null;
    }
    const userCredential = await createUserWithEmailAndPassword(firebaseAuthModule, email, password);
    const user = userCredential.user;

    const newUserProfile: UserProfile = {
      uid: user.uid,
      email: user.email,
      role: role || 'customer', // Default to customer if role is null
      displayName: user.email?.split('@')[0] || 'New User',
    };

    await setDoc(doc(db, "users", user.uid), newUserProfile);
    setUserProfile(newUserProfile);

    return userCredential;
  };

  const logout = async (): Promise<void> => {
    if (!isAuthServiceAvailable || !firebaseAuthModule) {
      setCurrentUser(null);
      setUserProfile(null);
      return Promise.resolve();
    }
    try {
      await firebaseSignOut(firebaseAuthModule);
    } catch (error) {
      console.error("[AuthContext] Firebase sign out error:", error);
      setCurrentUser(null);
      setUserProfile(null);
      throw error;
    }
  };

  const value = {
    currentUser,
    userProfile,
    loading,
    login,
    signup,
    logout,
    isAuthServiceAvailable,
    authServiceWarning,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
