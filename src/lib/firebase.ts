
// src/lib/firebase.ts
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

// Log environment variables for diagnostics at server start (reverted state)
console.log("Firebase Environment Variables as seen by Next.js at runtime (Reverted State):");
const envVarNames = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
];

let firebaseConfigErrorDetected = false;
let firebaseConfigPlaceholdersUsed = false;

// Default placeholder values (will not work for actual Firebase operations)
const PLACEHOLDER_API_KEY = "YOUR_API_KEY_PLACEHOLDER";
const PLACEHOLDER_AUTH_DOMAIN = "YOUR_AUTH_DOMAIN_PLACEHOLDER.firebaseapp.com";
const PLACEHOLDER_PROJECT_ID = "YOUR_PROJECT_ID_PLACEHOLDER";
const PLACEHOLDER_STORAGE_BUCKET = "YOUR_STORAGE_BUCKET_PLACEHOLDER.appspot.com";
const PLACEHOLDER_MESSAGING_SENDER_ID = "YOUR_SENDER_ID_PLACEHOLDER";
const PLACEHOLDER_APP_ID = "YOUR_APP_ID_PLACEHOLDER";


const effectiveFirebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || PLACEHOLDER_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || PLACEHOLDER_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || PLACEHOLDER_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || PLACEHOLDER_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || PLACEHOLDER_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || PLACEHOLDER_APP_ID,
};

// Check if actual values or placeholders are being used
if (
  effectiveFirebaseConfig.apiKey === PLACEHOLDER_API_KEY ||
  effectiveFirebaseConfig.authDomain === PLACEHOLDER_AUTH_DOMAIN ||
  effectiveFirebaseConfig.projectId === PLACEHOLDER_PROJECT_ID
) {
  firebaseConfigErrorDetected = true;
  firebaseConfigPlaceholdersUsed = true;
}

envVarNames.forEach(envVarName => {
  const value = process.env[envVarName];
  let displayValue = value;
  if (!value) {
    console.warn(`- ${envVarName}: UNDEFINED (Using internal placeholder)`);
    firebaseConfigErrorDetected = true; // Ensure this is true if any required var is missing
  } else if (value.includes("YOUR_") || value.length < 10 && (envVarName === "NEXT_PUBLIC_FIREBASE_API_KEY" || envVarName === "NEXT_PUBLIC_FIREBASE_APP_ID") ) {
    console.warn(`- ${envVarName}: Appears to be a placeholder value from .env.local: "${displayValue}"`);
    firebaseConfigErrorDetected = true; // If actual .env.local values are placeholders
  } else {
    if (envVarName === 'NEXT_PUBLIC_FIREBASE_API_KEY' && value.length > 8) {
      displayValue = `${value.substring(0, 4)}...${value.slice(-4)}`;
    }
    console.log(`- ${envVarName}: "${displayValue}"`);
  }
});

let firebaseConfigurationWarning: string | null = null;

if (firebaseConfigErrorDetected) {
  let detailedWarning = "🔥🔥🔥 Firebase Configuration Incomplete/Error 🔥🔥🔥\n";
  if (firebaseConfigPlaceholdersUsed) {
    detailedWarning += "The application is using INTERNAL PLACEHOLDER values for Firebase because actual environment variables were not found or are invalid.\n";
  } else {
    detailedWarning += "One or more NEXT_PUBLIC_FIREBASE_ environment variables are missing, empty, or appear to be placeholders in your .env.local file.\n";
  }
  detailedWarning += "Firebase features (Authentication, Firestore, etc.) will be DISABLED or NON-FUNCTIONAL.\n\n";
  detailedWarning += "👉 ACTION REQUIRED: Please correctly set up your '.env.local' file.\n\n";
  detailedWarning += "🛠️ How to Fix:\n";
  detailedWarning += "1.  Locate or Create '.env.local': This file MUST be in the ROOT directory of your project (the same folder as 'package.json', NOT inside 'src/').\n\n";
  detailedWarning += "2.  Get Your Firebase Credentials:\n";
  detailedWarning += "    *   Go to the Firebase Console: https://console.firebase.google.com/\n";
  detailedWarning += "    *   Select your project.\n";
  detailedWarning += "    *   Click the gear icon (Project settings) near 'Project Overview'.\n";
  detailedWarning += "    *   Scroll down to the 'Your apps' card.\n";
  detailedWarning += "    *   If you don't have a Web app (</>), create one.\n";
  detailedWarning += "    *   For your Web app, find the 'SDK setup and configuration' section and select the 'Config' option (it shows values like apiKey, authDomain, etc.).\n\n";
  detailedWarning += "3.  Populate '.env.local' with Your Credentials:\n";
  detailedWarning += "    *   Copy the following template into your '.env.local' file.\n";
  detailedWarning += "    *   Replace ALL placeholder values (e.g., YOUR_API_KEY_HERE) with the actual values from your Firebase project's 'Config' settings.\n\n";
  detailedWarning += "    ```\n";
  detailedWarning += "    NEXT_PUBLIC_FIREBASE_API_KEY=YOUR_API_KEY_HERE\n";
  detailedWarning += "    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=YOUR_AUTH_DOMAIN_HERE\n";
  detailedWarning += "    NEXT_PUBLIC_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID_HERE\n";
  detailedWarning += "    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=YOUR_STORAGE_BUCKET_HERE\n";
  detailedWarning += "    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID_HERE\n";
  detailedWarning += "    NEXT_PUBLIC_FIREBASE_APP_ID=YOUR_APP_ID_HERE\n";
  detailedWarning += "    ```\n\n";
  detailedWarning += "    Example of correctly filled values (DO NOT USE THESE, use your own):\n";
  detailedWarning += "    ```\n";
  detailedWarning += "    NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyB... (a long string)\n";
  detailedWarning += "    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=my-cool-app.firebaseapp.com\n";
  detailedWarning += "    NEXT_PUBLIC_FIREBASE_PROJECT_ID=my-cool-app\n";
  detailedWarning += "    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=my-cool-app.appspot.com\n";
  detailedWarning += "    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012\n";
  detailedWarning += "    NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abc123def456\n";
  detailedWarning += "    ```\n\n";
  detailedWarning += "4.  CRITICAL STEP: Restart Your Next.js Development Server:\n";
  detailedWarning += "    *   After saving changes to '.env.local', you MUST stop your Next.js development server (usually Ctrl+C in the terminal).\n";
  detailedWarning += "    *   Then, start it again (e.g., `npm run dev` or `yarn dev`).\n";
  detailedWarning += "    *   Next.js only reads .env.local files on startup. Changes won't apply until you restart.\n\n";
  detailedWarning += "If you've done all this and still see this message, double-check for typos in '.env.local' and ensure the file is saved in the correct location.\n";
  detailedWarning += "Firebase features (Authentication, Firestore, etc.) will be DISABLED.\n";
  detailedWarning += "This is a LOCAL ENVIRONMENT SETUP ISSUE. Please follow the instructions printed above or in the application UI.\n";
  detailedWarning += "Ensure your .env.local file is in the PROJECT ROOT (not src/) and you RESTART your dev server after changes.\n";
  detailedWarning += "🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥\n";
  
  // This specific console.error for the large banner is removed to reduce "error noise" in logs.
  // The detailedWarning string is still assigned to firebaseConfigurationWarning for UI display.
  // Individual console.warn for each missing/placeholder key will still appear above.
  firebaseConfigurationWarning = detailedWarning;
  console.warn("Firebase configuration issue detected. Detailed instructions are available in the firebaseConfigurationWarning variable and will be shown in the UI.");
}


let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null; // Firestore instance
let isFirebaseEffectivelyEnabled = false;

// Attempt to initialize Firebase only if no errors were detected AND not using placeholders
if (!firebaseConfigErrorDetected && !firebaseConfigPlaceholdersUsed) {
  try {
    if (!getApps().length) {
      app = initializeApp(effectiveFirebaseConfig);
    } else {
      app = getApps()[0];
    }

    if (app) {
      auth = getAuth(app);
      db = getFirestore(app); // Initialize Firestore
      isFirebaseEffectivelyEnabled = true;
      firebaseConfigurationWarning = null; // Clear warning if init successful
      console.log("✅ Firebase Initialized Successfully (Reverted State). Auth and Firestore services should be available.");
    } else {
      // This case should ideally not be reached if initializeApp throws or returns an app.
      throw new Error("Firebase app initialization returned null, which is unexpected.");
    }
  } catch (initError: any) {
    firebaseConfigurationWarning = `Firebase SDK Initialization Failed (Reverted State): ${initError.message}. Firebase features will be disabled. Check .env.local and Firebase project settings.`;
    console.error(firebaseConfigurationWarning, initError); // Log the actual init error
    isFirebaseEffectivelyEnabled = false;
    // Ensure app, auth, db are null if init failed
    app = null;
    auth = null;
    db = null;
  }
} else {
  // If config errors were detected or placeholders are used, Firebase is not effectively enabled.
  // The firebaseConfigurationWarning is already set by the checks above.
  // We don't try to initializeApp.
  isFirebaseEffectivelyEnabled = false;
  app = null;
  auth = null;
  db = null;
  if (!firebaseConfigurationWarning) { // Fallback generic warning if not already set by detailed checks
    firebaseConfigurationWarning = "Firebase configuration is incomplete or uses placeholder values. Firebase is disabled. Please check server logs and .env.local.";
  }
  console.warn("Firebase initialization skipped due to configuration issues or use of placeholders. " + firebaseConfigurationWarning);
}

export { app, auth, db, isFirebaseEffectivelyEnabled, firebaseConfigurationWarning };
