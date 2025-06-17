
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
      // Removed direct toast call from here to prevent potential secondary client-side exceptions.
      // The login/signup pages will use isFirebaseErrorState and firebaseErrorMessageState
      // to display an Alert component with detailed instructions.
      // Console logs from firebase.ts will also guide the user.
      console.error("[AuthContext] Firebase Service Error Detected:", firebaseServiceError);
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
      // If somehow firebaseAuth is null but firebaseServiceError wasn't set, handle it.
      const defaultErrorMsg = "Firebase Auth service is not available (firebaseAuth is null). Check Firebase setup.";
      console.warn("[AuthContext] " + defaultErrorMsg);
      setIsFirebaseErrorState(true);
      setFirebaseErrorMessageState(firebaseServiceError || defaultErrorMsg);
      setLoading(false); 
      return;
    }
  }, [firebaseServiceError]); // Removed toast from dependencies as it's no longer called in this path

  const login = async (email: string, password: string): Promise<UserCredential> => {
    if (isFirebaseErrorState || !firebaseAuth) {
      const message = firebaseErrorMessageState || "Firebase is not configured. Cannot log in.";
      toast({ variant: "destructive", title: "Login Unavailable", description: message, duration: 7000 });
      throw new Error(message);
    }
    return signInWithEmailAndPassword(firebaseAuth, email, password);
  };

  const signup = async (email: string, password: string): Promise<UserCredential> => {
    if (isFirebaseErrorState || !firebaseAuth) {
      const message = firebaseErrorMessageState || "Firebase is not configured. Cannot sign up.";
      toast({ variant: "destructive", title: "Signup Unavailable", description: message, duration: 7000 });
      throw new Error(message);
    }
    return createUserWithEmailAndPassword(firebaseAuth, email, password);
  };

  const logout = async (): Promise<void> => {
    if (isFirebaseErrorState || !firebaseAuth) {
      if (isFirebaseErrorState) { 
        toast({ variant: "destructive", title: "Logout Unavailable", description: firebaseErrorMessageState || "Firebase is not configured correctly.", duration: 7000 });
      }
      // If no actual firebase config error, but auth is null, just resolve without error toast
      // as the user might not even be "logged in" to a broken system.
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
