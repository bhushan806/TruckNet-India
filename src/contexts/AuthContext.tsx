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
import { auth as firebaseAuthModule, isFirebaseEffectivelyEnabled, firebaseConfigurationWarning as initialFirebaseConfigWarning, db } from '@/lib/firebase';
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from 'lucide-react';
import { doc, setDoc, getDoc } from "firebase/firestore";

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

const getProfileFromFirestore = async (user: User): Promise<UserProfile> => {
  if (!db) {
      console.warn("Firestore not available, falling back to static profile.");
      // Fallback for when DB is not ready, similar to the old static method
      const email = user.email || '';
      let role: UserRole = 'customer';
      if (email === 'admin@trucknet.pilot') role = 'admin';
      else if (email === 'operator@trucknet.pilot') role = 'operator';
      else if (email.startsWith('driver')) role = 'driver';
      return { uid: user.uid, email: user.email, role, displayName: user.displayName || email.split('@')[0]};
  }

  const userDocRef = doc(db, "users", user.uid);
  const docSnap = await getDoc(userDocRef);

  if (docSnap.exists()) {
    return docSnap.data() as UserProfile;
  } else {
    // This case handles users created via Firebase Console or other means
    // without a corresponding profile document.
    console.warn(`No profile found for user ${user.uid}, creating a default 'customer' profile.`);
    const defaultProfile: UserProfile = {
      uid: user.uid,
      email: user.email,
      role: 'customer',
      displayName: user.displayName || user.email?.split('@')[0]
    };
    await setDoc(userDocRef, defaultProfile);
    return defaultProfile;
  }
};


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
      if (user) {
        try {
          const profile = await getProfileFromFirestore(user);
          setUserProfile(profile);
          setCurrentUser(user);
        } catch (error) {
          console.error("Failed to fetch user profile:", error);
          toast({ variant: "destructive", title: "Profile Error", description: "Could not load user profile." });
          // Log out the user if their profile is inaccessible
          await firebaseSignOut(firebaseAuthModule);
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

    // Create user profile document in Firestore
    const userProfileData: UserProfile = {
      uid: user.uid,
      email: user.email,
      role: role,
      displayName: user.email?.split('@')[0],
    };

    await setDoc(doc(db, "users", user.uid), userProfileData);
    setUserProfile(userProfileData); // Manually set profile for immediate use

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
