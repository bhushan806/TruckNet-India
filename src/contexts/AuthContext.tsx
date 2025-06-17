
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
import { app as firebaseApp, auth as firebaseAuthModule, firebaseServiceError as initialFirebaseServiceError } from '@/lib/firebase'; // Renamed auth to firebaseAuthModule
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
  const [isFirebaseErrorState, setIsFirebaseErrorState] = useState(!!initialFirebaseServiceError);
  const [firebaseErrorMessageState, setFirebaseErrorMessageState] = useState<string | null>(initialFirebaseServiceError);

  useEffect(() => {
    if (initialFirebaseServiceError) {
      setIsFirebaseErrorState(true);
      setFirebaseErrorMessageState(initialFirebaseServiceError);
      // Removed direct toast from here to avoid potential secondary client-side exceptions.
      // The login/signup pages will use isFirebaseErrorState and firebaseErrorMessageState
      // to display an Alert component with detailed instructions.
      // Console logs from firebase.ts will also guide the user.
      console.error("[AuthContext] Firebase Service Error Detected on init:", initialFirebaseServiceError);
      setLoading(false);
      return; 
    }

    setIsFirebaseErrorState(false);
    setFirebaseErrorMessageState(null);

    if (firebaseAuthModule) { // Use the imported firebaseAuthModule
      const unsubscribe = onAuthStateChanged(firebaseAuthModule, (user) => {
        setCurrentUser(user);
        setLoading(false);
      }, (error) => {
        console.error("[AuthContext] onAuthStateChanged error:", error);
        // Do not toast here if Firebase itself is the problem, to avoid toast storms
        // If it's a transient network issue, it might be okay, but better safe.
        // The primary error should be the config error if that's the case.
        setLoading(false);
      });
      return unsubscribe;
    } else {
      // This case should be caught by initialFirebaseServiceError from firebase.ts.
      // If firebaseAuthModule is null and initialFirebaseServiceError wasn't set, it's a problem.
      const defaultErrorMsg = "[AuthContext] Firebase Auth service is not available (firebaseAuthModule is null). This should have been caught by 'firebaseServiceError' in firebase.ts. Check Firebase setup and console logs from firebase.ts.";
      console.error(defaultErrorMsg);
      setIsFirebaseErrorState(true);
      setFirebaseErrorMessageState(initialFirebaseServiceError || defaultErrorMsg);
      setLoading(false); 
      return;
    }
  }, []); // initialFirebaseServiceError is stable, no need to list as dep

  const login = async (email: string, password: string): Promise<UserCredential> => {
    if (isFirebaseErrorState || !firebaseAuthModule) {
      const message = firebaseErrorMessageState || "Firebase is not configured. Cannot log in.";
      toast({ variant: "destructive", title: "Login Unavailable", description: message, duration: 7000 });
      throw new Error(message);
    }
    return signInWithEmailAndPassword(firebaseAuthModule, email, password);
  };

  const signup = async (email: string, password: string): Promise<UserCredential> => {
    if (isFirebaseErrorState || !firebaseAuthModule) {
      const message = firebaseErrorMessageState || "Firebase is not configured. Cannot sign up.";
      toast({ variant: "destructive", title: "Signup Unavailable", description: message, duration: 7000 });
      throw new Error(message);
    }
    return createUserWithEmailAndPassword(firebaseAuthModule, email, password);
  };

  const logout = async (): Promise<void> => {
    if (isFirebaseErrorState || !firebaseAuthModule) {
      if (isFirebaseErrorState) { // Only show specific error if we know Firebase setup is the issue
        toast({ variant: "destructive", title: "Logout Unavailable", description: firebaseErrorMessageState || "Firebase is not configured correctly.", duration: 7000 });
      }
      // If no actual firebase config error, but auth is null (should not happen if logic is sound), 
      // just resolve without error toast.
      return Promise.resolve(); 
    }
    return firebaseSignOut(firebaseAuthModule);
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
