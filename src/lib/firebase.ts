
// src/lib/firebase.ts
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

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
if (typeof apiKeyFromEnv === 'undefined') {
  const errorMsg = "CRITICAL FIREBASE SETUP ERROR: NEXT_PUBLIC_FIREBASE_API_KEY is UNDEFINED. \n1. Ensure '.env.local' file exists in your PROJECT ROOT directory (not inside 'src'). \n2. Ensure it contains 'NEXT_PUBLIC_FIREBASE_API_KEY=your_actual_key'. \n3. You MUST RESTART your Next.js development server after creating/modifying '.env.local'.";
  console.error(errorMsg);
  throw new Error(errorMsg);
} else if (typeof apiKeyFromEnv !== 'string' || apiKeyFromEnv.trim() === "") {
  const errorMsg = `CRITICAL FIREBASE SETUP ERROR: NEXT_PUBLIC_FIREBASE_API_KEY is empty or not a string. Value received: "${apiKeyFromEnv}" (type: ${typeof apiKeyFromEnv}). \n1. Please ensure it's correctly set in '.env.local' in your PROJECT ROOT. \n2. RESTART your Next.js development server.`;
  console.error(errorMsg);
  throw new Error(errorMsg);
} else {
  console.log(`[Firebase Setup Diagnostics] Raw NEXT_PUBLIC_FIREBASE_API_KEY from env (partially masked): "${apiKeyFromEnv.substring(0, 5)}...${apiKeyFromEnv.substring(apiKeyFromEnv.length - 4)}" (length ${apiKeyFromEnv.length})`);
  if (apiKeyFromEnv.includes("your_") || apiKeyFromEnv.includes("YOUR_") || apiKeyFromEnv.includes("placeholder") || apiKeyFromEnv.length < 10) { // Common placeholder patterns or unusually short key
    const errorMsg = `CRITICAL FIREBASE SETUP ERROR: NEXT_PUBLIC_FIREBASE_API_KEY ("${apiKeyFromEnv.substring(0,10)}...") appears to be a placeholder or an invalid key. \n1. Please replace it with your actual Firebase API Key in '.env.local' in your PROJECT ROOT. \n2. RESTART your Next.js development server.`;
    console.error(errorMsg);
    throw new Error(errorMsg);
  }
}
// --- End Aggressive Early Diagnostics ---

const firebaseConfig = {
  apiKey: apiKeyFromEnv,
  authDomain: authDomainFromEnv,
  projectId: projectIdFromEnv,
  storageBucket: storageBucketFromEnv,
  messagingSenderId: messagingSenderIdFromEnv,
  appId: appIdFromEnv,
};

let app: FirebaseApp;
let auth: Auth;

if (!getApps().length) {
  try {
    console.log("[Firebase Setup] Initializing Firebase app with config:", {
      apiKey: firebaseConfig.apiKey ? firebaseConfig.apiKey.substring(0,5) + "..." : "NOT SET (but should have been caught above)",
      authDomain: firebaseConfig.authDomain,
      projectId: firebaseConfig.projectId,
    });
    app = initializeApp(firebaseConfig);
  } catch (initError: any) {
    console.error("[Firebase Setup] Error during initializeApp:", initError);
    let specificMessage = `Firebase initializeApp failed. Message: ${initError.message}. `;
    if (initError.message && (initError.message.toLowerCase().includes("api key") || initError.message.toLowerCase().includes("invalid"))) {
      specificMessage += `The API key used was "${apiKeyFromEnv ? apiKeyFromEnv.substring(0,5) + "..." : "UNDEFINED"}. `;
    }
    specificMessage += "Double-check ALL NEXT_PUBLIC_FIREBASE_ environment variables in '.env.local' (in PROJECT ROOT) and restart the server.";
    throw new Error(specificMessage);
  }
} else {
  app = getApps()[0];
  console.log("[Firebase Setup] Using existing Firebase app instance.");
}

try {
  auth = getAuth(app);
} catch (authError: any) {
  console.error("[Firebase Setup] Error during getAuth:", authError);
  if (authError.code === 'auth/invalid-api-key') {
    throw new Error(`Firebase getAuth failed: auth/invalid-api-key. This definitively means the API key ("${apiKeyFromEnv ? apiKeyFromEnv.substring(0,5) + "..." : "UNDEFINED"}") provided to Firebase was rejected by their servers. \n1. Please meticulously verify NEXT_PUBLIC_FIREBASE_API_KEY in your '.env.local' file (in PROJECT ROOT) is correct for your Firebase project. \n2. Ensure you RESTARTED your Next.js development server.`);
  }
  throw authError; // Re-throw other getAuth errors
}

export { app, auth };
