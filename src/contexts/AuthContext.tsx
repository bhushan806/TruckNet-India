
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
import { app as firebaseApp, auth as firebaseAuthModule, firebaseServiceError as initialFirebaseServiceError } from '@/lib/firebase';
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
          Follow the instructions provided to resolve this environment setup issue.
        </p>
      </div>
    </div>
  );
}


export function AuthProvider({ children }: AuthProviderProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast(); 
  
  // Use state for Firebase error status and message, initialized from firebase.ts
  const [isFirebaseErrorState, setIsFirebaseErrorState] = useState(!!initialFirebaseServiceError);
  const [firebaseErrorMessageState, setFirebaseErrorMessageState] = useState<string | null>(initialFirebaseServiceError);

  useEffect(() => {
    // If initialFirebaseServiceError was already set by firebase.ts, we honor that.
    if (initialFirebaseServiceError) {
      setIsFirebaseErrorState(true);
      setFirebaseErrorMessageState(initialFirebaseServiceError);
      // No global toast here; the full-page error or component-level alerts handle UI feedback.
      console.error("[AuthContext] Firebase Service Error Detected on init from firebase.ts:", initialFirebaseServiceError);
      setLoading(false);
      return; // Stop further Firebase initialization if already in error state
    }

    // If firebase.ts didn't report an error, but firebaseAuthModule is still null, 
    // it's an unexpected critical issue.
    if (!firebaseAuthModule) {
      const criticalMsg = "[AuthContext] CRITICAL: Firebase Auth service (firebaseAuthModule) is unexpectedly null, and no initial error was reported by firebase.ts. This indicates a deeper problem with Firebase setup or import. Authentication features will be disabled.";
      console.error(criticalMsg);
      setIsFirebaseErrorState(true);
      setFirebaseErrorMessageState(criticalMsg + "\nPlease review Firebase setup instructions in firebase.ts and ensure all environment variables are correct and the server restarted.");
      setLoading(false);
      return;
    }
    
    // If we reach here, initialFirebaseServiceError was null and firebaseAuthModule is available.
    // Proceed with onAuthStateChanged.
    setIsFirebaseErrorState(false); // Explicitly reset error state if we passed initial checks.
    setFirebaseErrorMessageState(null);

    const unsubscribe = onAuthStateChanged(firebaseAuthModule, (user) => {
      setCurrentUser(user);
      setLoading(false);
    }, (error) => {
      console.error("[AuthContext] onAuthStateChanged error:", error);
      // Avoid toasting if it's a Firebase config error to prevent toast storms.
      // This path is more for transient errors after successful init.
      setLoading(false);
    });

    return unsubscribe;
  }, []); // Intentionally empty: run once on mount to check initialFirebaseServiceError and set up listener.

  const login = async (email: string, password: string): Promise<UserCredential> => {
    if (isFirebaseErrorState || !firebaseAuthModule) {
      const message = firebaseErrorMessageState || "Firebase is not configured correctly. Login is unavailable.";
      toast({ variant: "destructive", title: "Login Unavailable", description: message, duration: 7000 });
      throw new Error(message);
    }
    return signInWithEmailAndPassword(firebaseAuthModule, email, password);
  };

  const signup = async (email: string, password: string): Promise<UserCredential> => {
    if (isFirebaseErrorState || !firebaseAuthModule) {
      const message = firebaseErrorMessageState || "Firebase is not configured correctly. Signup is unavailable.";
      toast({ variant: "destructive", title: "Signup Unavailable", description: message, duration: 7000 });
      throw new Error(message);
    }
    return createUserWithEmailAndPassword(firebaseAuthModule, email, password);
  };

  const logout = async (): Promise<void> => {
    if (isFirebaseErrorState || !firebaseAuthModule) {
      // Only show specific error if we know Firebase setup is the issue
      if (isFirebaseErrorState) { 
        toast({ variant: "destructive", title: "Logout Unavailable", description: firebaseErrorMessageState || "Firebase is not configured correctly.", duration: 7000 });
      }
      // Allow logout to "succeed" client-side if Firebase isn't usable
      setCurrentUser(null); 
      return Promise.resolve();
    }
    await firebaseSignOut(firebaseAuthModule);
    setCurrentUser(null); // Ensure client state is updated immediately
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

  // If Firebase is critically misconfigured, render a full-page error message.
  if (isFirebaseErrorState && firebaseErrorMessageState) {
    return <FirebaseErrorFallback message={firebaseErrorMessageState} />;
  }

  // If still loading initial auth state (and no Firebase error yet), show a loader.
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Initializing Application...</p>
      </div>
    );
  }

  // Otherwise, render the application.
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
