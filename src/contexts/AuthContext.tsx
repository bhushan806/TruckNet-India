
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
import { AlertTriangle, Loader2 } from 'lucide-react';

interface AuthContextType {
  currentUser: User | null;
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
  const [loading, setLoading] = useState(true); // Start true until first check completes
  const { toast } = useToast(); 
  
  const authServiceWarning = initialFirebaseConfigWarning; // This comes directly from firebase.ts
  const isAuthServiceAvailable = isFirebaseEffectivelyEnabled; // This also comes from firebase.ts

  useEffect(() => {
    if (!isAuthServiceAvailable || !firebaseAuthModule) {
      // Firebase is not configured or auth module is missing.
      // Log to console is done in firebase.ts. Login/Signup pages will show Alert.
      setCurrentUser(null);
      setLoading(false); // Firebase check is done, no auth state to wait for.
      return; // No need to set up onAuthStateChanged listener
    }
    
    // Firebase is configured, set up the listener.
    const unsubscribe = onAuthStateChanged(firebaseAuthModule, (user) => {
      setCurrentUser(user);
      setLoading(false); // Auth state determined (or confirmed no user)
    }, (error) => {
      console.error("[AuthContext] onAuthStateChanged error:", error);
      toast({
        variant: "destructive",
        title: "Authentication State Error",
        description: "Could not determine authentication state. Please try refreshing.",
        duration: 7000,
      });
      setCurrentUser(null); 
      setLoading(false); // Error occurred, stop loading
    });

    return unsubscribe; // Cleanup listener on unmount
  }, [isAuthServiceAvailable, toast]); // Re-run if isAuthServiceAvailable changes (though it's constant after init)
  
  // Display a global loading indicator ONLY if we expect Firebase to be available.
  // If Firebase is NOT available, loading should quickly become false (in useEffect) and app proceeds.
  if (loading && isAuthServiceAvailable) { 
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Initializing Application...</p>
      </div>
    );
  }
  // If loading is true but isAuthServiceAvailable is false, it means we are in the initial render cycle before useEffect sets loading to false.
  // We can show a minimal loading or let children render (they will likely check isAuthServiceAvailable too).
  // For simplicity, if loading is still true by this point and service is NOT available, we are likely in an intermediate state.
  // Let children render; they should handle isAuthServiceAvailable. Or, if we want to be stricter:
  if (loading && !isAuthServiceAvailable) {
    // This state should be very brief, as useEffect will set loading to false quickly.
    // Optionally, show a minimal loader or nothing to avoid flashes.
    // For now, let it pass to render children, who should respect isAuthServiceAvailable.
  }


  const login = async (email: string, password: string): Promise<UserCredential | null> => {
    if (!isAuthServiceAvailable || !firebaseAuthModule) {
      console.warn("[AuthContext] Login attempt while Firebase Auth service is unavailable.");
      // Toast is now primarily handled by the login page itself if submit is attempted.
      // This function could still be called programmatically, so a console warn is good.
      return null;
    }
    return signInWithEmailAndPassword(firebaseAuthModule, email, password);
  };

  const signup = async (email: string, password: string): Promise<UserCredential | null> => {
    if (!isAuthServiceAvailable || !firebaseAuthModule) {
      console.warn("[AuthContext] Signup attempt while Firebase Auth service is unavailable.");
      return null;
    }
    return createUserWithEmailAndPassword(firebaseAuthModule, email, password);
  };

  const logout = async (): Promise<void> => {
    if (!isAuthServiceAvailable || !firebaseAuthModule) {
      setCurrentUser(null); 
      console.warn("[AuthContext] Logout called, but Firebase Auth service is not available.");
      // A toast here could be redundant if UI calling logout already checks.
      return Promise.resolve(); 
    }
    try {
        await firebaseSignOut(firebaseAuthModule);
        setCurrentUser(null); 
    } catch (error) {
        console.error("[AuthContext] Firebase sign out error:", error);
        setCurrentUser(null); // Ensure local state is cleared even on Firebase error
        throw error; 
    }
  };

  const value = {
    currentUser,
    loading, // This loading reflects the onAuthStateChanged status
    login,
    signup,
    logout,
    isAuthServiceAvailable, 
    authServiceWarning,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
