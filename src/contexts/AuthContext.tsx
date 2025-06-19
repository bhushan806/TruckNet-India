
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
import { auth as firebaseAuthModule, db as firestoreDb, isFirebaseEffectivelyEnabled, firebaseConfigurationWarning as initialFirebaseConfigWarning } from '@/lib/firebase'; 
import { useToast } from "@/hooks/use-toast"; 
import { AlertTriangle, Loader2 } from 'lucide-react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'operator' | 'driver' | 'customer' | null;

export interface UserProfile {
  uid: string;
  email: string | null;
  role: UserRole;
  displayName?: string;
  createdAt?: any; // serverTimestamp
}

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserCredential | null>;
  signup: (email: string, password: string, initialRole?: UserRole) => Promise<UserCredential | null>;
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
  
  const authServiceWarning = initialFirebaseConfigWarning; // Get warning from firebase.ts
  const isAuthServiceAvailable = isFirebaseEffectivelyEnabled; // Get status from firebase.ts


  useEffect(() => {
    if (!isAuthServiceAvailable || !firebaseAuthModule || !firestoreDb) {
      // If Firebase services aren't available from the start, don't attempt listener
      setCurrentUser(null);
      setUserProfile(null);
      setLoading(false); // Stop loading state
      return;
    }
    
    const unsubscribe = onAuthStateChanged(firebaseAuthModule, async (user) => {
      setCurrentUser(user);
      if (user) {
        // Fetch user profile from Firestore
        const userDocRef = doc(firestoreDb, "users", user.uid);
        try {
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            setUserProfile(userDocSnap.data() as UserProfile);
          } else {
            // This case might happen if user doc creation failed during signup
            // Or if admin created auth user but not profile doc
            console.warn(`No profile found for user ${user.uid}, setting role to null.`);
            // Potentially create a default profile here or handle as guest
             setUserProfile({ uid: user.uid, email: user.email, role: null }); // Default to no role
          }
        } catch (error) {
            console.error("[AuthContext] Error fetching user profile:", error);
            setUserProfile(null); // Error fetching profile
            toast({ variant: "destructive", title: "Profile Error", description: "Could not load user profile."});
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    }, (error) => {
      // This error callback for onAuthStateChanged is for listener setup errors, not auth errors like wrong password.
      console.error("[AuthContext] onAuthStateChanged error:", error);
      toast({
        variant: "destructive",
        title: "Authentication State Error",
        description: "Could not determine authentication state. Please try refreshing.",
        duration: 7000,
      });
      setCurrentUser(null); // Ensure user is null on listener error
      setUserProfile(null);
      setLoading(false);
    });

    return unsubscribe; // Cleanup subscription on unmount
  }, [isAuthServiceAvailable, toast]); // Depend on isAuthServiceAvailable
  
  // Display a loading screen while auth state is being determined, but only if service is available
  if (loading && isAuthServiceAvailable) { 
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Initializing Application...</p>
      </div>
    );
  }

  // If Firebase isn't configured, we might show a general app-level warning or limited UI,
  // but children will still render to show specific warnings on login/signup pages.
  // The loading state should be false here if service is not available.

  const login = async (email: string, password: string): Promise<UserCredential | null> => {
    if (!isAuthServiceAvailable || !firebaseAuthModule) {
      console.warn("[AuthContext] Login attempt while Firebase Auth service is unavailable.");
      // Potentially throw an error or return a specific status
      return null;
    }
    return signInWithEmailAndPassword(firebaseAuthModule, email, password);
  };

  const signup = async (email: string, password: string, initialRole: UserRole = 'driver'): Promise<UserCredential | null> => {
    if (!isAuthServiceAvailable || !firebaseAuthModule || !firestoreDb) {
      console.warn("[AuthContext] Signup attempt while Firebase Auth/Firestore service is unavailable.");
      return null;
    }
    const userCredential = await createUserWithEmailAndPassword(firebaseAuthModule, email, password);
    if (userCredential.user) {
      // Create user profile in Firestore
      const userDocRef = doc(firestoreDb, "users", userCredential.user.uid);
      const profile: UserProfile = {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        role: initialRole, // Use the provided role
        displayName: userCredential.user.email?.split('@')[0] || 'New User', // Basic display name
        createdAt: serverTimestamp(),
      };
      try {
        await setDoc(userDocRef, profile);
        setUserProfile(profile); // Optimistically update local profile
      } catch (error) {
        console.error("[AuthContext] Error creating user profile in Firestore:", error);
        // User created in Auth, but profile creation failed. Handle this inconsistency.
        // Maybe delete the Auth user or flag for admin. For now, log and toast.
        toast({ variant: "destructive", title: "Profile Creation Failed", description: "Account created, but profile setup failed. Please contact support."});
      }
    }
    return userCredential;
  };

  const logout = async (): Promise<void> => {
    if (!isAuthServiceAvailable || !firebaseAuthModule) {
      // Handle logout even if Firebase isn't perfectly set up, by clearing local state
      setCurrentUser(null); 
      setUserProfile(null);
      console.warn("[AuthContext] Logout called, but Firebase Auth service is not available. Cleared local session.");
      return Promise.resolve(); // Or throw an error if strict Firebase dependency is required for logout.
    }
    try {
        await firebaseSignOut(firebaseAuthModule);
        // onAuthStateChanged will handle setting currentUser and userProfile to null
    } catch (error) {
        console.error("[AuthContext] Firebase sign out error:", error);
        // Even if Firebase signout fails, clear local state as a fallback
        setCurrentUser(null); 
        setUserProfile(null);
        throw error; // Re-throw so UI can handle if needed
    }
  };

  const value = {
    currentUser,
    userProfile,
    loading,
    login,
    signup,
    logout,
    isAuthServiceAvailable, // Pass this down
    authServiceWarning,   // Pass this down
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

    