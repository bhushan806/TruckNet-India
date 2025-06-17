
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
          Follow the instructions provided (likely in the message above and in your console) to resolve this environment setup issue.
        </p>
      </div>
    </div>
  );
}


export function AuthProvider({ children }: AuthProviderProps) {
  // If firebase.ts reported a critical error during its module evaluation,
  // immediately render the fallback and do nothing else.
  if (initialFirebaseServiceError) {
    console.error("[AuthContext] Firebase critical setup error detected from firebase.ts, rendering fallback immediately. Message:", initialFirebaseServiceError);
    return <FirebaseErrorFallback message={initialFirebaseServiceError} />;
  }

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast(); 
  
  useEffect(() => {
    // This check is now secondary, primary check is initialFirebaseServiceError above.
    // This handles cases where firebase.ts didn't report an error, but firebaseAuthModule is still unexpectedly null.
    if (!firebaseAuthModule) {
      const criticalMsg = "[AuthContext] CRITICAL: Firebase Auth service (firebaseAuthModule) is unexpectedly null after initial checks passed. This indicates a severe problem with Firebase setup or import. Authentication features will be disabled.";
      console.error(criticalMsg);
      // To ensure UI updates if this rare state occurs, we need to trigger a re-render that shows an error.
      // This would ideally be handled by enhancing initialFirebaseServiceError to cover this,
      // or by setting a state here that leads to FirebaseErrorFallback.
      // For now, AuthProvider will render children but features will fail.
      // A more robust solution might throw or set a specific error state here.
      setLoading(false);
      return;
    }
    
    const unsubscribe = onAuthStateChanged(firebaseAuthModule, (user) => {
      setCurrentUser(user);
      setLoading(false);
    }, (error) => {
      console.error("[AuthContext] onAuthStateChanged error:", error);
      toast({
        variant: "destructive",
        title: "Authentication State Error",
        description: "Could not determine authentication state. Please try refreshing. If the issue persists, contact support.",
        duration: 7000,
      });
      setLoading(false);
    });

    return unsubscribe; // Cleanup subscription on unmount
  }, [toast]); // toast is a dependency

  const login = async (email: string, password: string): Promise<UserCredential> => {
    if (initialFirebaseServiceError || !firebaseAuthModule) {
      const message = initialFirebaseServiceError || "Firebase Auth service is not available. Login failed.";
      toast({ variant: "destructive", title: "Login Unavailable", description: message, duration: 7000 });
      throw new Error(message);
    }
    return signInWithEmailAndPassword(firebaseAuthModule, email, password);
  };

  const signup = async (email: string, password: string): Promise<UserCredential> => {
    if (initialFirebaseServiceError || !firebaseAuthModule) {
      const message = initialFirebaseServiceError || "Firebase Auth service is not available. Signup failed.";
      toast({ variant: "destructive", title: "Signup Unavailable", description: message, duration: 7000 });
      throw new Error(message);
    }
    return createUserWithEmailAndPassword(firebaseAuthModule, email, password);
  };

  const logout = async (): Promise<void> => {
    if (initialFirebaseServiceError || !firebaseAuthModule) {
      setCurrentUser(null); // Clear local state regardless
      const message = initialFirebaseServiceError || "Firebase Auth service is not available. Logout may not fully complete with the server.";
      // Avoid toasting here if it's a setup error, as the FirebaseErrorFallback should be visible.
      // Only toast if it's an unexpected !firebaseAuthModule without initialFirebaseServiceError.
      if (!initialFirebaseServiceError) {
          toast({ variant: "destructive", title: "Logout Issue", description: message, duration: 7000 });
      }
      console.warn("[AuthContext] Logout called, but Firebase is not properly configured. Message:", message);
      return Promise.resolve(); 
    }
    await firebaseSignOut(firebaseAuthModule);
    setCurrentUser(null); 
  };

  const value = {
    currentUser,
    loading,
    login,
    signup,
    logout,
    isFirebaseError: !!initialFirebaseServiceError, 
    firebaseErrorMessage: initialFirebaseServiceError,
  };

  // This loading state is for the onAuthStateChanged listener,
  // not for the initialFirebaseServiceError check (which renders fallback immediately).
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Initializing Application...</p>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
