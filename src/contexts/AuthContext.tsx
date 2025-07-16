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

export type UserRole = 'admin' | 'operator' | 'driver' | 'customer';

export interface UserProfile {
  uid: string;
  email: string | null;
  roles: UserRole[];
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
  activeRole: UserRole | null;
  setActiveRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

const getProfileFromFirestore = async (user: User): Promise<UserProfile | null> => {
  if (!db) {
    console.warn("Firestore not available, cannot fetch profile.");
    return null;
  }

  const userDocRef = doc(db, "users", user.uid);
  const docSnap = await getDoc(userDocRef);

  if (docSnap.exists()) {
    const data = docSnap.data();
    // Ensure roles is always an array for consistency
    if (!Array.isArray(data.roles) || data.roles.length === 0) {
        // Fallback for profiles that might have a single 'role' property from older structure
        const singleRole = data.role as UserRole;
        return { ...data, roles: singleRole ? [singleRole] : ['customer'] } as UserProfile;
    }
    return data as UserProfile;
  } else {
    console.warn(`No profile found for user ${user.uid}. A default profile will be created on next sign-up.`);
    return null;
  }
};


interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [activeRole, setActiveRoleState] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const authServiceWarning = isFirebaseEffectivelyEnabled ? null : initialFirebaseConfigWarning;
  const isAuthServiceAvailable = isFirebaseEffectivelyEnabled;

  const setActiveRole = (role: UserRole) => {
    setActiveRoleState(role);
    if(typeof window !== "undefined") {
      localStorage.setItem('activeRole', role);
    }
  };


  useEffect(() => {
    if (!isAuthServiceAvailable || !firebaseAuthModule) {
      setCurrentUser(null);
      setUserProfile(null);
      setActiveRoleState(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(firebaseAuthModule, async (user) => {
      setLoading(true);
      if (user) {
        try {
          const profile = await getProfileFromFirestore(user);
          setUserProfile(profile);
          setCurrentUser(user);

          if (profile && profile.roles.length > 0) {
            const storedRole = localStorage.getItem('activeRole') as UserRole;
            // Set active role to stored role if valid, otherwise default to first role
            setActiveRoleState(profile.roles.includes(storedRole) ? storedRole : profile.roles[0]);
          } else {
            setActiveRoleState(null);
          }

        } catch (error) {
          console.error("Failed to fetch user profile:", error);
          toast({ variant: "destructive", title: "Profile Error", description: "Could not load user profile." });
          await firebaseSignOut(firebaseAuthModule);
        }
      } else {
        setUserProfile(null);
        setCurrentUser(null);
        setActiveRoleState(null);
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
      setActiveRoleState(null);
      setLoading(false);
    });

    return unsubscribe;
  }, [isAuthServiceAvailable, toast]);
  

  const login = async (email: string, password: string): Promise<UserCredential | null> => {
    if (!isAuthServiceAvailable || !firebaseAuthModule) {
       toast({
        variant: "destructive",
        title: "Login Unavailable",
        description: "Firebase is not configured. Please follow the setup instructions.",
      });
      return null;
    }
    // Auth state change will handle setting user and profile
    return signInWithEmailAndPassword(firebaseAuthModule, email, password);
  };

  const signup = async (email: string, password: string, role: UserRole): Promise<UserCredential | null> => {
    if (!isAuthServiceAvailable || !firebaseAuthModule || !db || !role) {
       toast({
        variant: "destructive",
        title: "Signup Unavailable",
        description: "Firebase is not configured or role not provided.",
      });
      return null;
    }
    
    const userCredential = await createUserWithEmailAndPassword(firebaseAuthModule, email, password);
    const user = userCredential.user;

    const userProfileData: UserProfile = {
      uid: user.uid,
      email: user.email,
      roles: [role], // Store roles as an array
      displayName: user.email?.split('@')[0],
    };

    await setDoc(doc(db, "users", user.uid), userProfileData);
    
    // Manually set profile for immediate use after signup
    setUserProfile(userProfileData); 
    setActiveRole(role);

    return userCredential;
  };

  const logout = async (): Promise<void> => {
    if (!isAuthServiceAvailable || !firebaseAuthModule) {
      setCurrentUser(null);
      setUserProfile(null);
      setActiveRoleState(null);
      return Promise.resolve();
    }
    try {
      await firebaseSignOut(firebaseAuthModule);
       if(typeof window !== "undefined") {
         localStorage.removeItem('activeRole');
       }
    } catch (error) {
      console.error("[AuthContext] Firebase sign out error:", error);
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
    activeRole,
    setActiveRole,
  };

  if (loading && !currentUser) {
     return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Initializing Application...</p>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
