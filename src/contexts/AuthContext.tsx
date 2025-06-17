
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
import { app as firebaseApp, auth as firebaseAuth, firebaseServiceError } from '@/lib/firebase';
import { useToast } from "@/hooks/use-toast"; 

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserCredential>;
  signup: (email: string, password: string) => Promise<UserCredential>;
  logout: () => Promise<void>;
  isFirebaseError: boolean; 
  firebaseErrorMessage: string | null;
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
  const [loading, setLoading] = useState(true);
  const { toast } = useToast(); 
  const [isFirebaseErrorState, setIsFirebaseErrorState] = useState(!!firebaseServiceError);
  const [firebaseErrorMessageState, setFirebaseErrorMessageState] = useState<string | null>(firebaseServiceError);

  useEffect(() => {
    if (firebaseServiceError) {
      setIsFirebaseErrorState(true);
      setFirebaseErrorMessageState(firebaseServiceError);
      toast({
        variant: "destructive",
        title: "Firebase Configuration Error",
        description: (
          <div className="space-y-2 text-sm">
            <p className="font-semibold">Authentication features are disabled.</p>
            <p>Details:</p>
            <pre className="whitespace-pre-wrap bg-destructive/10 p-2 rounded-md text-destructive-foreground text-xs">{firebaseServiceError}</pre>
            <p className="font-semibold mt-2">Please check your browser console for detailed instructions and ensure your '.env.local' file in the PROJECT ROOT is correctly set up, then RESTART your server.</p>
          </div>
        ),
        duration: Infinity, 
      });
      setLoading(false);
      return; 
    }

    setIsFirebaseErrorState(false);
    setFirebaseErrorMessageState(null);

    if (firebaseAuth) { 
      const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
        setCurrentUser(user);
        setLoading(false);
      }, (error) => {
        // This error callback for onAuthStateChanged might catch other runtime auth errors
        console.error("[AuthContext] onAuthStateChanged error:", error);
        toast({
          variant: "destructive",
          title: "Authentication State Error",
          description: "There was an issue monitoring authentication state. " + error.message,
        });
        setLoading(false);
      });
      return unsubscribe;
    } else {
      // This case should ideally be caught by firebaseServiceError already.
      console.warn("[AuthContext] Firebase Auth service is not available (firebaseAuth is null). Authentication will be disabled.");
      setIsFirebaseErrorState(true);
      setFirebaseErrorMessageState(firebaseServiceError || "Firebase Auth service is null. Check Firebase setup.");
      setLoading(false); 
      return;
    }
  }, [toast]);

  const login = async (email: string, password: string): Promise<UserCredential> => {
    if (isFirebaseErrorState || !firebaseAuth) {
      const message = firebaseErrorMessageState || "Firebase is not configured. Cannot log in.";
      toast({ variant: "destructive", title: "Login Unavailable", description: message });
      throw new Error(message);
    }
    return signInWithEmailAndPassword(firebaseAuth, email, password);
  };

  const signup = async (email: string, password: string): Promise<UserCredential> => {
    if (isFirebaseErrorState || !firebaseAuth) {
      const message = firebaseErrorMessageState || "Firebase is not configured. Cannot sign up.";
      toast({ variant: "destructive", title: "Signup Unavailable", description: message });
      throw new Error(message);
    }
    return createUserWithEmailAndPassword(firebaseAuth, email, password);
  };

  const logout = async (): Promise<void> => {
    if (isFirebaseErrorState || !firebaseAuth) {
      if (isFirebaseErrorState) { // Only show toast if there was an actual config error
        toast({ variant: "destructive", title: "Logout Unavailable", description: firebaseErrorMessageState || "Firebase is not configured correctly." });
      }
      return Promise.resolve(); 
    }
    return firebaseSignOut(firebaseAuth);
  };

  const value = {
    currentUser,
    loading,
    login,
    signup,
    logout,
    isFirebaseError: isFirebaseErrorState,
    firebaseErrorMessage: firebaseErrorMessageState,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
