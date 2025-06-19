
// src/lib/firebase.ts
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore"; // Import Firestore

// --- START DIAGNOSTIC LOGGING ---
console.log("Firebase Environment Variables as seen by Next.js at runtime (will show 'USING_PLACEHOLDER_...' if .env.local is not set up):");
const envVarNames = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
];
envVarNames.forEach(envVarName => {
  let valueToLog = process.env[envVarName];
  // Mask API key for security, but show if it's a placeholder or undefined
  if (envVarName === 'NEXT_PUBLIC_FIREBASE_API_KEY' && valueToLog && valueToLog.length > 8 && !valueToLog.startsWith("PLACEHOLDER_")) {
    valueToLog = `${valueToLog.substring(0, 4)}...${valueToLog.slice(-4)}`;
  }
  console.log(`- ${envVarName}: ${valueToLog === undefined ? "UNDEFINED (will use placeholder)" : `"${valueToLog}"`}`);
});
console.log("--- END DIAGNOSTIC LOGGING ---");
// ---

// Default placeholder values
const PLACEHOLDER_API_KEY = "PLACEHOLDER_AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX";
const PLACEHOLDER_AUTH_DOMAIN = "PLACEHOLDER_your-project-id.firebaseapp.com";
const PLACEHOLDER_PROJECT_ID = "PLACEHOLDER_your-project-id";
const PLACEHOLDER_STORAGE_BUCKET = "PLACEHOLDER_your-project-id.appspot.com";
const PLACEHOLDER_MESSAGING_SENDER_ID = "PLACEHOLDER_123456789012";
const PLACEHOLDER_APP_ID = "PLACEHOLDER_1:123456789012:web:xxxxxxxxxxxxxxxxxxxxxx";

const firebaseConfigValues = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || PLACEHOLDER_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || PLACEHOLDER_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || PLACEHOLDER_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || PLACEHOLDER_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || PLACEHOLDER_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || PLACEHOLDER_APP_ID,
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null; // Firestore instance
let isFirebaseEffectivelyEnabled = false;
let firebaseConfigurationWarning: string | null = null;

const CRITICAL_ERROR_HEADER = "\n\n🔥🔥🔥 Firebase Configuration Incomplete/Error 🔥🔥🔥\n";
const CRITICAL_ERROR_FOOTER = "\nFirebase features (Authentication, Firestore, etc.) will be DISABLED or NON-FUNCTIONAL until this is resolved.\nThis is a LOCAL ENVIRONMENT SETUP ISSUE. Please follow the instructions printed above or in the application UI.\nEnsure your .env.local file is in the PROJECT ROOT (not src/) and you RESTART your dev server after changes.\n🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥\n";

const missingOrPlaceholderKeys: string[] = [];
let usingPlaceholders = false;

// Check each key
(Object.keys(firebaseConfigValues) as Array<keyof typeof firebaseConfigValues>).forEach((key) => {
  const envVarName = `NEXT_PUBLIC_FIREBASE_${key.replace(/([A-Z])/g, '_$1').toUpperCase()}`;
  const value = firebaseConfigValues[key]; // This is the process.env value OR the placeholder

  if (value.startsWith("PLACEHOLDER_")) {
    usingPlaceholders = true;
    missingOrPlaceholderKeys.push(`${envVarName} (is using a TEMPORARY PLACEHOLDER - ${value}. Real Firebase features require your actual key from .env.local)`);
  } else if (typeof process.env[envVarName] === 'undefined') {
    // This case implies the env var was undefined AND no placeholder was defined for it (which shouldn't happen with current setup)
    // Or, if we didn't want to use placeholders, this would be the primary check.
    // For now, the startsWith("PLACEHOLDER_") is the main determinant of whether user config is missing.
    missingOrPlaceholderKeys.push(`${envVarName} (is UNDEFINED in process.env - make sure it's in your .env.local file and you've restarted the server)`);
  } else if (typeof value !== 'string' || value.trim() === "") {
    missingOrPlaceholderKeys.push(`${envVarName} (is EMPTY - it needs a value from your Firebase project)`);
  }
});


if (usingPlaceholders || missingOrPlaceholderKeys.length > 0) {
  const detailedInstructions = `
${usingPlaceholders ? "WARNING: Firebase is currently using TEMPORARY PLACEHOLDER values because your specific project keys were not found in '.env.local'.\nREAL Firebase features like login, signup, and database interactions WILL NOT WORK correctly until you provide your actual project credentials.\n\n" : ""}
Firebase is not configured correctly. The following environment variables are missing, empty, or appear to be placeholders in your .env.local file (must be in PROJECT ROOT):
${missingOrPlaceholderKeys.map(msg => `- ${msg}`).join('\n')}

To enable Firebase features with YOUR project, please ensure all NEXT_PUBLIC_FIREBASE_* variables are correctly set in '.env.local' and RESTART your Next.js development server.

How to fix this (PLEASE READ CAREFULLY):
1.  **Locate or Create '.env.local' File:**
    *   This file MUST be in the **ROOT DIRECTORY** of your project (the same folder as 'package.json' and 'next.config.ts').
    *   It should NOT be inside the 'src/' directory.
    *   If it doesn't exist, create it.

2.  **Find Your Firebase Project Credentials:**
    *   Go to the Firebase Console: https://console.firebase.google.com/
    *   Select your Firebase project.
    *   Click the gear icon (⚙️) next to "Project Overview" in the left sidebar, then select "Project settings".
    *   Scroll down to the "Your apps" card.
    *   If you don't have a Web app (</>), create one.
    *   For your Web app, find the "SDK setup and configuration" section and select the "Config" option (it shows values like apiKey, authDomain, etc.).

3.  **Populate '.env.local' with Your Credentials:**
    *   Copy the following template into your '.env.local' file.
    *   **Replace ALL placeholder values** (e.g., YOUR_API_KEY_HERE) with the actual values from your Firebase project's "Config" settings.

    \`\`\`
    NEXT_PUBLIC_FIREBASE_API_KEY=YOUR_API_KEY_HERE
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=YOUR_AUTH_DOMAIN_HERE
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID_HERE
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=YOUR_STORAGE_BUCKET_HERE
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID_HERE
    NEXT_PUBLIC_FIREBASE_APP_ID=YOUR_APP_ID_HERE
    \`\`\`

    **Example of correctly filled values (DO NOT USE THESE, use your own):**
    \`\`\`
    NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyB... (a long string)
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=my-cool-app.firebaseapp.com
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=my-cool-app
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=my-cool-app.appspot.com
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
    NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abc123def456
    \`\`\`

4.  **CRITICAL STEP: Restart Your Next.js Development Server:**
    *   After saving changes to '.env.local', you **MUST** stop your Next.js development server (usually Ctrl+C in the terminal).
    *   Then, start it again (e.g., \`npm run dev\` or \`yarn dev\`).
    *   Next.js only reads .env.local files on startup. Changes won't apply until you restart.

If you've done all this and still see this message (especially the 'USING_PLACEHOLDER' part), double-check for typos in '.env.local' and ensure the file is saved in the correct location.
`;
  firebaseConfigurationWarning = detailedInstructions; // Set the warning
  console.warn(CRITICAL_ERROR_HEADER + firebaseConfigurationWarning + CRITICAL_ERROR_FOOTER); // Log it
  
} else {
  // This block executes if all NEXT_PUBLIC_FIREBASE_ variables are found AND are not placeholders
  firebaseConfigurationWarning = null; // Clear any previous warnings if config is now good
  console.log("✅ Firebase environment variables seem to be correctly loaded from .env.local.");
}

// Initialize Firebase with the (potentially placeholder) values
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
    console.log("[Firebase Diagnostics] Attempting to initialize Firebase app with config (API key masked if real):", {
      apiKey: firebaseConfig.apiKey.startsWith("PLACEHOLDER_") ? firebaseConfig.apiKey : firebaseConfig.apiKey.substring(0,5) + "..." + firebaseConfig.apiKey.slice(-4),
      authDomain: firebaseConfig.authDomain,
      projectId: firebaseConfig.projectId,
      // storageBucket: firebaseConfig.storageBucket, // Optional to log
      // messagingSenderId: firebaseConfig.messagingSenderId, // Optional to log
      // appId: firebaseConfig.appId, // Optional to log
    });
    app = initializeApp(firebaseConfig);
  } else {
    app = getApps()[0];
    console.log("[Firebase Diagnostics] Using existing Firebase app instance.");
  }

  if (app) {
    auth = getAuth(app);
    db = getFirestore(app); // Initialize Firestore
    // Only set to true if NOT using placeholders.
    // If using placeholders, Firebase might initialize but won't be truly "effective".
    isFirebaseEffectivelyEnabled = !usingPlaceholders; 
    
    if (usingPlaceholders) {
      console.warn("Firebase SDK initialized with PLACEHOLDER values. Actual Firebase functionality (login, database) will likely fail. Please configure .env.local with your real project keys.");
      // firebaseConfigurationWarning is already set by the block above.
    } else {
      // If we are not using placeholders and app initialized, clear any warning.
      firebaseConfigurationWarning = null; 
      console.log("✅ Firebase Initialized Successfully with REAL keys: Auth and Firestore services should be available.");
    }
  } else {
    // This case should be rare if initializeApp doesn't throw.
    const appNullError = "Firebase app object is null after initialization attempt. This is unexpected. Firebase features will be DISABLED. Ensure your .env.local file is in the PROJECT ROOT and RESTART your server.";
    firebaseConfigurationWarning = firebaseConfigurationWarning ? firebaseConfigurationWarning + "\n" + appNullError : appNullError;
    console.warn(CRITICAL_ERROR_HEADER + appNullError + CRITICAL_ERROR_FOOTER);
    isFirebaseEffectivelyEnabled = false;
  }
} catch (initError: any) {
  const sdkError = `Firebase SDK Initialization Failed (initializeApp/getAuth/getFirestore):\n${initError.message}\nCode: ${initError.code || 'N/A'}.\n\nThis can happen if config values are present but still incorrect (e.g., wrong API key for the project ID, or Firestore not enabled in your Firebase project console), or if placeholder values are used and are rejected by the SDK.\nFirebase features will be DISABLED.\nDouble-check ALL NEXT_PUBLIC_FIREBASE_* variables in '.env.local', ensure Firestore is enabled for your project in the Firebase console, and RESTART your dev server.`;
  firebaseConfigurationWarning = firebaseConfigurationWarning ? firebaseConfigurationWarning + "\n\n" + sdkError : sdkError;
  console.warn(CRITICAL_ERROR_HEADER + sdkError + "\nFull error object:", initError, CRITICAL_ERROR_FOOTER);
  app = null;
  auth = null;
  db = null;
  isFirebaseEffectivelyEnabled = false;
}

export { app, auth, db, isFirebaseEffectivelyEnabled, firebaseConfigurationWarning };

    