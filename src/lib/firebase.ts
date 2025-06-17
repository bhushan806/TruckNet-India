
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

// --- Aggressive Early Diagnostics for API Key ---
console.log(
  "[Firebase Setup Diagnostics] Attempting to read NEXT_PUBLIC_FIREBASE_API_KEY from environment."
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let firebaseServiceError: string | null = null;

if (typeof apiKeyFromEnv === 'undefined') {
  firebaseServiceError = "CRITICAL FIREBASE SETUP ERROR: NEXT_PUBLIC_FIREBASE_API_KEY is UNDEFINED. \n1. Ensure '.env.local' file exists in your PROJECT ROOT directory (not inside 'src'). \n2. Ensure it contains 'NEXT_PUBLIC_FIREBASE_API_KEY=your_actual_key'. \n3. You MUST RESTART your Next.js development server after creating/modifying '.env.local'.";
  console.error("\n\n" + "!!! Firebase Initialization Failed !!!\n" + firebaseServiceError + "\nCheck browser console & instructions above carefully.\n\n");
} else if (typeof apiKeyFromEnv !== 'string' || apiKeyFromEnv.trim() === "") {
  firebaseServiceError = `CRITICAL FIREBASE SETUP ERROR: NEXT_PUBLIC_FIREBASE_API_KEY is empty or not a string. Value received: "${apiKeyFromEnv}" (type: ${typeof apiKeyFromEnv}). \n1. Please ensure it's correctly set in '.env.local' in your PROJECT ROOT. \n2. RESTART your Next.js development server.`;
  console.error("\n\n" + "!!! Firebase Initialization Failed !!!\n" + firebaseServiceError + "\nCheck browser console & instructions above carefully.\n\n");
} else if (apiKeyFromEnv.includes("your_") || apiKeyFromEnv.includes("YOUR_") || apiKeyFromEnv.includes("placeholder") || apiKeyFromEnv.length < 10) {
  firebaseServiceError = `CRITICAL FIREBASE SETUP ERROR: NEXT_PUBLIC_FIREBASE_API_KEY ("${apiKeyFromEnv.substring(0,10)}...") appears to be a PLACEHOLDER or an INVALID key. \n1. Please replace it with your actual Firebase API Key in '.env.local' (in PROJECT ROOT directory). \n2. RESTART your Next.js development server.`;
  console.error("\n\n" + "!!! Firebase Initialization Failed !!!\n" + firebaseServiceError + "\nCheck browser console & instructions above carefully.\n\n");
} else {
  // API key seems present and not an obvious placeholder, proceed with initialization
  console.log(`[Firebase Setup Diagnostics] Raw NEXT_PUBLIC_FIREBASE_API_KEY from env (partially masked): "${apiKeyFromEnv.substring(0, 5)}...${apiKeyFromEnv.substring(apiKeyFromEnv.length - 4)}" (length ${apiKeyFromEnv.length})`);

  const firebaseConfig = {
    apiKey: apiKeyFromEnv, // Use the validated variable
    authDomain: authDomainFromEnv,
    projectId: projectIdFromEnv,
    storageBucket: storageBucketFromEnv,
    messagingSenderId: messagingSenderIdFromEnv,
    appId: appIdFromEnv,
  };

  // Check if all other necessary config values are present
  const requiredConfigKeys: (keyof typeof firebaseConfig)[] = ['apiKey', 'authDomain', 'projectId', 'appId'];
  const missingConfigs = requiredConfigKeys
    .filter(key => typeof firebaseConfig[key] === 'undefined' || firebaseConfig[key] === null || String(firebaseConfig[key]).trim() === '')
    .map(key => `NEXT_PUBLIC_FIREBASE_${key.replace(/([A-Z])/g, '_$1').toUpperCase()}`);

  if (missingConfigs.length > 0) {
    firebaseServiceError = `CRITICAL FIREBASE SETUP ERROR: The following Firebase config values are UNDEFINED or EMPTY: ${missingConfigs.join(', ')}. \nPlease ensure all required NEXT_PUBLIC_FIREBASE_* variables are correctly set in '.env.local' (PROJECT ROOT) and RESTART your server.`;
    console.error("\n\n" + "!!! Firebase Initialization Failed !!!\n" + firebaseServiceError + "\nCheck browser console & instructions above carefully.\n\n");
  } else {
    try {
      if (!getApps().length) {
        console.log("[Firebase Setup] Initializing Firebase app with config:", {
          apiKey: firebaseConfig.apiKey ? firebaseConfig.apiKey.substring(0,5) + "..." : "NOT SET",
          authDomain: firebaseConfig.authDomain,
          projectId: firebaseConfig.projectId,
        });
        app = initializeApp(firebaseConfig);
      } else {
        app = getApps()[0];
        console.log("[Firebase Setup] Using existing Firebase app instance.");
      }

      if (app) { // Only try to getAuth if app was initialized
        auth = getAuth(app);
        console.log("[Firebase Setup] Firebase app and auth services obtained/initialized successfully.");
      } else {
        // This case should ideally be caught by earlier checks, but as a fallback:
        if (!firebaseServiceError) { // Avoid overwriting a more specific error
            firebaseServiceError = "Firebase app object is null after initialization attempt. This is unexpected. Check previous console errors.";
            console.error("\n\n" + "!!! Firebase Initialization Failed !!!\n" + firebaseServiceError + "\n\n");
        }
      }

    } catch (initError: any) {
      firebaseServiceError = `Firebase SDK Initialization Failed during initializeApp/getAuth: ${initError.message}. Code: ${initError.code || 'N/A'}. \nThis usually means the provided API Key or other configuration values are incorrect, even if present. \n1. Double-check ALL NEXT_PUBLIC_FIREBASE_ environment variables in '.env.local' (PROJECT ROOT). \n2. Ensure the values are for the correct Firebase project. \n3. RESTART your Next.js development server.`;
      console.error("\n\n" + "!!! Firebase Initialization Failed !!!\n" + firebaseServiceError + "\nFull error object:", initError, "\n\n");
      app = null; // Ensure app is null if init fails
      auth = null; // Ensure auth is null if init fails
    }
  }
}

export { app, auth, firebaseServiceError };
