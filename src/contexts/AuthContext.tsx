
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
import { app as firebaseApp, auth as firebaseAuthModule, initialFirebaseServiceError } from '@/lib/firebase'; 
import { useToast } from "@/hooks/use-toast"; 
import { AlertTriangle, Loader2 } from 'lucide-react';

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

function FirebaseErrorFallback({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4 sm:p-6 md:p-8">
      <div className="bg-destructive text-destructive-foreground p-6 sm:p-8 rounded-lg shadow-2xl max-w-2xl w-full border-2 border-destructive-foreground/50">
        <div className="flex items-center mb-4">
          <AlertTriangle className="h-10 w-10 mr-4 text-destructive-foreground" />
          <h1 className="text-2xl sm:text-3xl font-bold">Application Configuration Error</h1>
        </div>
        <h2 className="text-lg sm:text-xl font-semibold mb-3">Firebase Not Configured Correctly</h2>
        <p className="mb-4 text-sm sm:text-base">
          The application cannot connect to Firebase due to a configuration issue. 
          Authentication and other Firebase-dependent features are currently disabled.
        </p>
        <div className="bg-black/20 p-4 rounded-md mb-4">
          <p className="font-mono text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">
            {message}
          </p>
        </div>
        <p className="text-sm sm:text-base">
          Please check your browser's developer console and your terminal for more detailed diagnostic messages. 
          Follow the instructions provided (likely in the message above and in your console) to resolve this environment setup issue.
        </p>
      </div>
    </div>
  );
}


export function AuthProvider({ children }: AuthProviderProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFirebaseErrorState, setIsFirebaseErrorState] = useState(!!initialFirebaseServiceError);
  const [firebaseErrorMessageState, setFirebaseErrorMessageState] = useState(initialFirebaseServiceError || null);
  const { toast } = useToast(); 
  
  useEffect(() => {
    if (initialFirebaseServiceError) {
      console.error("[AuthContext] Firebase critical setup error detected from firebase.ts. Authentication features disabled. Message:", initialFirebaseServiceError);
      setLoading(false);
      // No toast here, FirebaseErrorFallback will be rendered.
      return;
    }
    
    if (!firebaseAuthModule) {
      const criticalMsg = "[AuthContext] CRITICAL: Firebase Auth service (firebaseAuthModule) is unexpectedly null after initial checks passed. This indicates a severe problem with Firebase setup or import. Authentication features will be disabled.";
      console.error(criticalMsg);
      setIsFirebaseErrorState(true);
      setFirebaseErrorMessageState(criticalMsg);
      setLoading(false);
      // No toast here, FirebaseErrorFallback will be rendered.
      return;
    }
    
    const unsubscribe = onAuthStateChanged(firebaseAuthModule, (user) => {
      setCurrentUser(user);
      setLoading(false);
    }, (error) => {
      console.error("[AuthContext] onAuthStateChanged error:", error);
      // This toast is for runtime auth state issues, not initial setup.
      toast({
        variant: "destructive",
        title: "Authentication State Error",
        description: "Could not determine authentication state. Please try refreshing. If the issue persists, contact support.",
        duration: 7000,
      });
      setLoading(false);
    });

    return unsubscribe;
  }, [toast]);

  // If there's a critical Firebase setup error, render the fallback UI immediately.
  if (isFirebaseErrorState && firebaseErrorMessageState) {
    return <FirebaseErrorFallback message={firebaseErrorMessageState} />;
  }
  
  // Show loading screen while determining auth state, but only if no critical error.
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Initializing Application...</p>
      </div>
    );
  }

  const login = async (email: string, password: string): Promise<UserCredential> => {
    if (isFirebaseErrorState || !firebaseAuthModule) {
      const message = firebaseErrorMessageState || "Firebase Auth service is not available. Login failed.";
      toast({ variant: "destructive", title: "Login Unavailable", description: "Firebase is not configured correctly. Please check setup instructions.", duration: 7000 });
      throw new Error(message);
    }
    return signInWithEmailAndPassword(firebaseAuthModule, email, password);
  };

  const signup = async (email: string, password: string): Promise<UserCredential> => {
    if (isFirebaseErrorState || !firebaseAuthModule) {
      const message = firebaseErrorMessageState || "Firebase Auth service is not available. Signup failed.";
      toast({ variant: "destructive", title: "Signup Unavailable", description: "Firebase is not configured correctly. Please check setup instructions.", duration: 7000 });
      throw new Error(message);
    }
    return createUserWithEmailAndPassword(firebaseAuthModule, email, password);
  };

  const logout = async (): Promise<void> => {
    if (isFirebaseErrorState || !firebaseAuthModule) {
      setCurrentUser(null); 
      const message = firebaseErrorMessageState || "Firebase Auth service is not available. Logout may not fully complete with the server.";
      console.warn("[AuthContext] Logout called, but Firebase is not properly configured. Message:", message);
      // Avoid toasting here if it's a setup error, as the FirebaseErrorFallback should be visible.
      return Promise.resolve(); 
    }
    await firebaseSignOut(firebaseAuthModule);
    setCurrentUser(null); 
  };

  const value = {
    currentUser,
    loading, // This will be false if we reached here (either successfully or after fallback)
    login,
    signup,
    logout,
    isFirebaseError: isFirebaseErrorState, 
    firebaseErrorMessage: firebaseErrorMessageState,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
