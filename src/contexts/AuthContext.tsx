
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
import { auth as firebaseAuthModule, isFirebaseEffectivelyEnabled, firebaseConfigurationWarning as initialFirebaseConfigWarning } from '@/lib/firebase';
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from 'lucide-react';

// Simplified UserRole for this reverted state
export type UserRole = 'admin' | 'operator' | 'driver' | 'customer' | null;

// Simplified UserProfile for this reverted state
export interface UserProfile {
  uid: string;
  email: string | null;
  role: UserRole; // Role can be set based on email or a default, not from Firestore here
  displayName?: string;
}

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null; // Simplified, not from Firestore
  loading: boolean;
  login: (email: string, password: string) => Promise<UserCredential | null>;
  signup: (email: string, password: string) => Promise<UserCredential | null>; // Role selection removed for simplicity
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
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null); // Simplified profile
  const [loading, setLoading] = useState(true);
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

    const unsubscribe = onAuthStateChanged(firebaseAuthModule, (user) => {
      setCurrentUser(user);
      if (user) {
        // Create a basic user profile locally, not from Firestore
        let role: UserRole = 'driver'; // Default role
        if (user.email?.includes('admin@')) role = 'admin';
        else if (user.email?.includes('operator@')) role = 'operator';
        else if (user.email?.includes('customer@')) role = 'customer';


        setUserProfile({
          uid: user.uid,
          email: user.email,
          role: role,
          displayName: user.email?.split('@')[0] || 'User',
        });
      } else {
        setUserProfile(null);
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

  const signup = async (email: string, password: string): Promise<UserCredential | null> => {
    if (!isAuthServiceAvailable || !firebaseAuthModule) {
       toast({
        variant: "destructive",
        title: "Signup Unavailable",
        description: "Firebase is not configured. Please follow the setup instructions.",
      });
      return null;
    }
    return createUserWithEmailAndPassword(firebaseAuthModule, email, password);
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
