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
import { Loader2 } from 'lucide-react';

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
  signup: (email: string, password: string) => Promise<UserCredential | null>;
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
      setCurrentUser(user);
      if (user && db) {
        // Fetch user profile from Firestore
        const userDocRef = doc(db, "users", user.uid);
        try {
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
                setUserProfile(userDoc.data() as UserProfile);
            } else {
                // This case can happen if a user exists in Auth but not in Firestore.
                // We can create a default profile here or log them out.
                console.warn(`No user document found for UID: ${user.uid}. A default profile will be created.`);
                const newUserProfile: UserProfile = {
                    uid: user.uid,
                    email: user.email,
                    role: 'customer', // Assign a default role
                    displayName: user.email?.split('@')[0] || 'New User',
                };
                await setDoc(userDocRef, newUserProfile);
                setUserProfile(newUserProfile);
            }
        } catch (error) {
            console.error("Error fetching user document:", error);
            setUserProfile(null); // Clear profile on error
        }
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

    // Create a user document in Firestore
    const newUserProfile: UserProfile = {
      uid: user.uid,
      email: user.email,
      role: 'customer', // Default role for new signups
      displayName: user.email?.split('@')[0] || 'New User',
    };

    await setDoc(doc(db, "users", user.uid), newUserProfile);
    setUserProfile(newUserProfile); // Set profile immediately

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
