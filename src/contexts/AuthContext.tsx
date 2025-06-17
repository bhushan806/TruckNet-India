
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
import { app as firebaseApp, auth as firebaseAuth, firebaseServiceError } from '@/lib/firebase'; // Import new error state
import { useToast } from "@/hooks/use-toast"; 

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserCredential>;
  signup: (email: string, password: string) => Promise<UserCredential>;
  logout: () => Promise<void>;
  isFirebaseError: boolean; // Expose error state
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
  const [isFirebaseError, setIsFirebaseError] = useState(false);

  useEffect(() => {
    if (firebaseServiceError) {
      setIsFirebaseError(true);
      toast({
        variant: "destructive",
        title: "Firebase Configuration Error",
        description: firebaseServiceError + " Authentication features are disabled. Please check your browser console for detailed instructions. You MUST fix the '.env.local' file in your PROJECT ROOT and RESTART the server.",
        duration: Infinity, 
      });
      setLoading(false);
      return; 
    }

    setIsFirebaseError(false);
    if (firebaseAuth) { 
      const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
        setCurrentUser(user);
        setLoading(false);
      });
      return unsubscribe;
    } else {
      // This case implies firebaseAuth itself is null from firebase.ts, which means a config error happened.
      // The firebaseServiceError check above should catch most of these.
      console.warn("[AuthContext] Firebase Auth service is not available. Authentication will be disabled.");
      setLoading(false); 
      return;
    }
  }, [toast]);

  const login = async (email: string, password: string): Promise<UserCredential> => {
    if (!firebaseAuth || firebaseServiceError) {
      const message = firebaseServiceError || "Firebase is not configured. Cannot log in.";
      toast({ variant: "destructive", title: "Login Error", description: message });
      throw new Error(message);
    }
    return signInWithEmailAndPassword(firebaseAuth, email, password);
  };

  const signup = async (email: string, password: string): Promise<UserCredential> => {
    if (!firebaseAuth || firebaseServiceError) {
      const message = firebaseServiceError || "Firebase is not configured. Cannot sign up.";
      toast({ variant: "destructive", title: "Signup Error", description: message });
      throw new Error(message);
    }
    return createUserWithEmailAndPassword(firebaseAuth, email, password);
  };

  const logout = async (): Promise<void> => {
    if (!firebaseAuth || firebaseServiceError) {
      if (firebaseServiceError) { // Only show toast if there was an actual config error
        toast({ variant: "destructive", title: "Logout Unavailable", description: "Firebase is not configured correctly." });
      }
      // If no actual error but auth is somehow still null, logout is a no-op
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
    isFirebaseError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
