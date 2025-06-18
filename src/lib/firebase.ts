
// src/lib/firebase.ts
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore"; // Import Firestore

const firebaseConfigValues = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null; // Firestore instance
let isFirebaseEffectivelyEnabled = false;
let firebaseConfigurationWarning: string | null = null;

const criticalErrorPrefix = "\n\n!!! Firebase Configuration Incomplete !!!\n";
const criticalErrorSuffix = "\nFirebase features (like Authentication, Firestore) will be DISABLED.\nCheck .env.local in PROJECT ROOT & RESTART your Next.js server.\n\n";

const missingOrPlaceholderKeys: string[] = [];

(Object.keys(firebaseConfigValues) as Array<keyof typeof firebaseConfigValues>).forEach((key) => {
  const envVarName = `NEXT_PUBLIC_FIREBASE_${key.replace(/([A-Z])/g, '_$1').toUpperCase()}`;
  const value = firebaseConfigValues[key];
  if (typeof value === 'undefined') {
    missingOrPlaceholderKeys.push(`${envVarName} (is UNDEFINED)`);
  } else if (typeof value !== 'string' || value.trim() === "") {
    missingOrPlaceholderKeys.push(`${envVarName} (is EMPTY)`);
  } else if (value.includes("your_") || value.includes("YOUR_") || value.includes("placeholder") || (key === 'apiKey' && value.length < 10)) {
    missingOrPlaceholderKeys.push(`${envVarName} (appears to be a PLACEHOLDER or INVALID: "${value.substring(0,10)}...")`);
  }
});

if (missingOrPlaceholderKeys.length > 0) {
  firebaseConfigurationWarning = `Firebase is not configured correctly. The following environment variables are missing, empty, or appear to be placeholders in your .env.local file (must be in PROJECT ROOT):\n- ${missingOrPlaceholderKeys.join('\n- ')}\n\nTo enable Firebase features, please ensure all NEXT_PUBLIC_FIREBASE_* variables are correctly set in '.env.local' and RESTART your Next.js development server.`;
  console.warn(criticalErrorPrefix + firebaseConfigurationWarning + criticalErrorSuffix);
  // app, auth, and db remain null, isFirebaseEffectivelyEnabled remains false
} else {
  // All essential configs seem to be present and not obvious placeholders
  const firebaseConfig = {
    apiKey: firebaseConfigValues.apiKey as string,
    authDomain: firebaseConfigValues.authDomain as string,
    projectId: firebaseConfigValues.projectId as string,
    storageBucket: firebaseConfigValues.storageBucket as string,
    messagingSenderId: firebaseConfigValues.messagingSenderId as string,
    appId: firebaseConfigValues.appId as string,
  };

  try {
    if (!getApps().length) {
      console.log("[Firebase Diagnostics] Initializing Firebase app with config (API key masked):", {
        apiKey: firebaseConfig.apiKey ? firebaseConfig.apiKey.substring(0,5) + "..." + firebaseConfig.apiKey.slice(-4) : "NOT SET (ERROR)",
        authDomain: firebaseConfig.authDomain,
        projectId: firebaseConfig.projectId,
      });
      app = initializeApp(firebaseConfig);
    } else {
      app = getApps()[0];
      console.log("[Firebase Diagnostics] Using existing Firebase app instance.");
    }

    if (app) {
      auth = getAuth(app);
      db = getFirestore(app); // Initialize Firestore
      isFirebaseEffectivelyEnabled = true;
      console.log("[Firebase Diagnostics] Firebase app, auth, and Firestore services initialized successfully.");
    } else {
      firebaseConfigurationWarning = "Firebase app object is null after initialization attempt. This is unexpected. Firebase features will be DISABLED.";
      console.warn(criticalErrorPrefix + firebaseConfigurationWarning + criticalErrorSuffix);
      app = null; 
      auth = null; 
      db = null;
      isFirebaseEffectivelyEnabled = false;
    }
  } catch (initError: any) {
    firebaseConfigurationWarning = `Firebase SDK Initialization Failed (initializeApp/getAuth/getFirestore): ${initError.message}. Code: ${initError.code || 'N/A'}.\nThis can happen if config values are present but still incorrect (e.g., wrong API key for the project ID, Firestore not enabled in Firebase console).\nFirebase features will be DISABLED. Double-check ALL NEXT_PUBLIC_FIREBASE_ variables in '.env.local', ensure Firestore is enabled in your Firebase project, and RESTART server.`;
    console.warn(criticalErrorPrefix + firebaseConfigurationWarning + "\nFull error object:", initError, criticalErrorSuffix);
    app = null;
    auth = null;
    db = null;
    isFirebaseEffectivelyEnabled = false;
  }
}

export { app, auth, db, isFirebaseEffectivelyEnabled, firebaseConfigurationWarning };
