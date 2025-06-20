
// src/lib/firebase.ts
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

// Log environment variables for diagnostics at server start
// This is a simplified version for the reverted state
console.log("Firebase Environment Variables (Simplified Check):");
const envVarNames = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
];
let firebaseConfigErrorDetected = false;
envVarNames.forEach(envVarName => {
  const value = process.env[envVarName];
  if (!value) {
    console.warn(`- ${envVarName}: UNDEFINED OR EMPTY. Firebase might not work.`);
    firebaseConfigErrorDetected = true;
  } else {
    // Mask API key for security if it's not a placeholder
    let displayValue = value;
    if (envVarName === 'NEXT_PUBLIC_FIREBASE_API_KEY' && value.length > 8 && !value.includes("PLACEHOLDER")) {
      displayValue = `${value.substring(0, 4)}...${value.slice(-4)}`;
    }
    console.log(`- ${envVarName}: "${displayValue}"`);
  }
});

if (firebaseConfigErrorDetected) {
  console.error(
    "🔥🔥🔥 Firebase Configuration Issue Detected 🔥🔥🔥\n" +
    "One or more NEXT_PUBLIC_FIREBASE_ environment variables are missing or empty.\n" +
    "Please ensure all required Firebase variables are correctly set in your '.env.local' file (in the project root) and RESTART your Next.js development server.\n" +
    "Firebase features (Authentication, Firestore, etc.) will likely be DISABLED or NON-FUNCTIONAL until this is resolved.\n" +
    "See Firebase Console > Project settings > Your apps > SDK setup and configuration (Config) for your project's values." +
    "Example .env.local content:\n" +
    "NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyYOUR_API_KEY\n" +
    "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com\n" +
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id\n" +
    "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com\n" +
    "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1234567890\n" +
    "NEXT_PUBLIC_FIREBASE_APP_ID=1:1234567890:web:abcdef123456\n" +
    "🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥"
  );
}


const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let isFirebaseEffectivelyEnabled = false;
let firebaseConfigurationWarning: string | null = null;

if (
  !firebaseConfig.apiKey || firebaseConfig.apiKey.includes("YOUR_") ||
  !firebaseConfig.authDomain || firebaseConfig.authDomain.includes("YOUR_") ||
  !firebaseConfig.projectId || firebaseConfig.projectId.includes("YOUR_")
) {
  firebaseConfigurationWarning =
    "Firebase configuration is incomplete or uses placeholder values. " +
    "Authentication and Firestore functionalities will be disabled. " +
    "Please provide your actual Firebase project credentials in .env.local and restart the server.";
  console.warn(firebaseConfigurationWarning);
  isFirebaseEffectivelyEnabled = false;
} else {
  try {
    if (!getApps().length) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApps()[0];
    }

    if (app) {
      auth = getAuth(app);
      db = getFirestore(app);
      isFirebaseEffectivelyEnabled = true;
      firebaseConfigurationWarning = null;
      console.log("✅ Firebase Initialized Successfully. Auth and Firestore services should be available.");
    } else {
      throw new Error("Firebase app initialization returned null.");
    }
  } catch (initError: any) {
    firebaseConfigurationWarning = `Firebase SDK Initialization Failed: ${initError.message}. Firebase features will be disabled. Check your .env.local and Firebase project settings.`;
    console.error(firebaseConfigurationWarning, initError);
    app = null;
    auth = null;
    db = null;
    isFirebaseEffectivelyEnabled = false;
  }
}

export { app, auth, db, isFirebaseEffectivelyEnabled, firebaseConfigurationWarning };
