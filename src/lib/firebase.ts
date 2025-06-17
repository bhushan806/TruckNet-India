
// src/lib/firebase.ts
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

// --- Read all environment variables first ---
const apiKeyFromEnv = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
const authDomainFromEnv = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
const projectIdFromEnv = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const storageBucketFromEnv = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
const messagingSenderIdFromEnv = process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID;
const appIdFromEnv = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let initialFirebaseServiceError: string | null = null; // Renamed for clarity

const criticalErrorPrefix = "\n\n" + "!!! Firebase Initialization Failed !!!\n";
const criticalErrorSuffix = "\nCheck browser console & instructions above carefully.\n\n";

// Perform initial checks for critical environment variables
if (typeof apiKeyFromEnv === 'undefined') {
  initialFirebaseServiceError = "CRITICAL FIREBASE SETUP ERROR: NEXT_PUBLIC_FIREBASE_API_KEY is UNDEFINED. \n1. Ensure '.env.local' file exists in your PROJECT ROOT directory (not inside 'src'). \n2. Ensure it contains 'NEXT_PUBLIC_FIREBASE_API_KEY=your_actual_key'. \n3. You MUST RESTART your Next.js development server after creating/modifying '.env.local'.";
  console.error(criticalErrorPrefix + initialFirebaseServiceError + criticalErrorSuffix);
} else if (typeof apiKeyFromEnv !== 'string' || apiKeyFromEnv.trim() === "") {
  initialFirebaseServiceError = `CRITICAL FIREBASE SETUP ERROR: NEXT_PUBLIC_FIREBASE_API_KEY is empty or not a string. Value received: "${apiKeyFromEnv}" (type: ${typeof apiKeyFromEnv}). \n1. Please ensure it's correctly set in '.env.local' in your PROJECT ROOT. \n2. RESTART your Next.js development server.`;
  console.error(criticalErrorPrefix + initialFirebaseServiceError + criticalErrorSuffix);
} else if (apiKeyFromEnv.includes("your_") || apiKeyFromEnv.includes("YOUR_") || apiKeyFromEnv.includes("placeholder") || apiKeyFromEnv.length < 10) {
  initialFirebaseServiceError = `CRITICAL FIREBASE SETUP ERROR: NEXT_PUBLIC_FIREBASE_API_KEY ("${apiKeyFromEnv.substring(0,5)}...") appears to be a PLACEHOLDER or an INVALID key. \n1. Please replace it with your actual Firebase API Key in '.env.local' (located in your PROJECT ROOT directory, NOT '/src'). \n2. RESTART your Next.js development server.`;
  console.error(criticalErrorPrefix + initialFirebaseServiceError + criticalErrorSuffix);
}

// If the API key seems okay, build the config and check other variables
if (!initialFirebaseServiceError) {
  const firebaseConfig = {
    apiKey: apiKeyFromEnv, // Already validated
    authDomain: authDomainFromEnv,
    projectId: projectIdFromEnv,
    storageBucket: storageBucketFromEnv,
    messagingSenderId: messagingSenderIdFromEnv,
    appId: appIdFromEnv,
  };

  const requiredConfigDetails: { key: keyof typeof firebaseConfig; envVarName: string }[] = [
    { key: 'authDomain', envVarName: 'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN' },
    { key: 'projectId', envVarName: 'NEXT_PUBLIC_FIREBASE_PROJECT_ID' },
    { key: 'storageBucket', envVarName: 'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET' },
    { key: 'messagingSenderId', envVarName: 'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID' },
    { key: 'appId', envVarName: 'NEXT_PUBLIC_FIREBASE_APP_ID' },
  ];

  const missingOrPlaceholderConfigs: string[] = [];
  requiredConfigDetails.forEach(detail => {
    const value = firebaseConfig[detail.key];
    const stringValue = String(value);
    if (typeof value === 'undefined' || value === null || stringValue.trim() === '' || stringValue.includes("your_") || stringValue.includes("YOUR_") || stringValue.includes("placeholder")) {
      missingOrPlaceholderConfigs.push(detail.envVarName);
    }
  });

  if (missingOrPlaceholderConfigs.length > 0) {
    initialFirebaseServiceError = `CRITICAL FIREBASE SETUP ERROR: One or more Firebase config values are MISSING, EMPTY, or appear to be PLACEHOLDERS: ${missingOrPlaceholderConfigs.join(', ')}. \n1. Please ensure all required NEXT_PUBLIC_FIREBASE_* variables are correctly set with your ACTUAL project values in '.env.local' (located in your PROJECT ROOT directory, NOT '/src'). \n2. After creating or modifying '.env.local', you MUST RESTART your Next.js development server.`;
    console.error(criticalErrorPrefix + initialFirebaseServiceError + criticalErrorSuffix);
  } else {
    // Only attempt to initialize Firebase if all config checks passed
    try {
      if (!getApps().length) {
        console.log("[Firebase Setup Diagnostics] Initializing Firebase app with config (API key masked):", {
          apiKey: firebaseConfig.apiKey ? firebaseConfig.apiKey.substring(0,5) + "..." + firebaseConfig.apiKey.slice(-4) : "NOT SET (ERROR)",
          authDomain: firebaseConfig.authDomain,
          projectId: firebaseConfig.projectId,
        });
        app = initializeApp(firebaseConfig);
      } else {
        app = getApps()[0];
        console.log("[Firebase Setup Diagnostics] Using existing Firebase app instance.");
      }

      if (app) {
        auth = getAuth(app);
        console.log("[Firebase Setup Diagnostics] Firebase app and auth services obtained/initialized successfully.");
      } else {
        initialFirebaseServiceError = "CRITICAL FIREBASE SETUP ERROR: Firebase app object is null after initialization attempt. This is unexpected. This typically means the provided configuration in .env.local (PROJECT ROOT) is incorrect or the server was not restarted after changes. Please check previous console errors and ensure all NEXT_PUBLIC_FIREBASE_* variables are correct.";
        console.error(criticalErrorPrefix + initialFirebaseServiceError + criticalErrorSuffix);
      }
    } catch (initError: any) {
      initialFirebaseServiceError = `CRITICAL FIREBASE SETUP ERROR: Firebase SDK Initialization Failed during initializeApp/getAuth: ${initError.message}. Code: ${initError.code || 'N/A'}. \nThis usually means the provided API Key or other configuration values in '.env.local' (PROJECT ROOT) are incorrect, even if present. \n1. Double-check ALL NEXT_PUBLIC_FIREBASE_ environment variables in '.env.local'. \n2. Ensure the values are for the correct Firebase project. \n3. You MUST RESTART your Next.js development server after changes.`;
      console.error(criticalErrorPrefix + initialFirebaseServiceError + "\nFull error object:", initError, criticalErrorSuffix);
      app = null;
      auth = null;
    }
  }
}

if (initialFirebaseServiceError && !app && !auth) {
  console.error("[Firebase Setup Diagnostics] Due to critical setup errors, Firebase app and auth services are NOT available.");
}

export { app, auth, initialFirebaseServiceError };
