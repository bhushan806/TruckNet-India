
// src/lib/firebase.ts
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

// The configuration object now ONLY reads from environment variables.
// If .env.local is not set up, these will be undefined.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// --- Simplified Configuration Validation ---
// This checks if the essential variables were loaded from .env.local
const isConfigured =
  firebaseConfig.apiKey &&
  firebaseConfig.projectId;

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

// Initialize Firebase only if it's configured and hasn't been initialized already.
if (isConfigured && !getApps().length) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (e) {
    console.error("Firebase initialization failed:", e);
    // Prevent app from using partially initialized services
    app = null;
    auth = null;
    db = null;
  }
} else if (isConfigured && getApps().length > 0) {
  // If already initialized, just get the instances.
  app = getApps()[0];
  auth = getAuth(app);
  db = getFirestore(app);
}


export { app, auth, db };
export const isFirebaseEffectivelyEnabled = !!app;

// This is the detailed warning/guide that will be shown in the UI.
export const firebaseConfigurationWarning = `
## How to Fix the Login Issue (Firebase Setup)

The login form is hidden because your app is not connected to a Firebase project. Follow these steps to fix it:

**Step 1: Create a \`.env.local\` file**
- This file MUST be in the **root directory** of your project (the same folder as \`package.json\`, not inside \`src/\`).

**Step 2: Get Your Firebase Credentials**
- Go to the [Firebase Console](https://console.firebase.google.com/).
- Select your project (or create a new one).
- In your Project Settings (gear icon ⚙️), scroll down to the "Your apps" card.
- Click on the "Web" icon (\`</>\`) to create a new web app or find your existing one.
- In the app's settings, find the "SDK setup and configuration" section and select **Config**.

**Step 2.5: Create the Firestore Database (CRUCIAL STEP)**
- In the Firebase Console, go to the **Build** section in the left menu and click on **Firestore Database**.
- Click the **Create database** button.
- Start in **test mode** for now. This will allow your app to read and write data while you're developing. We will secure this later.
- Choose a location for your database (pick one close to you).
- **If you don't do this step, you will see 'client is offline' errors.**

**Step 3: Copy Your Credentials into \`.env.local\`**
- Copy the entire code block below into your \`.env.local\` file.
- **Replace ALL values** (like \`YOUR_API_KEY_HERE\`) with the actual values from your Firebase project's Config.

\`\`\`
NEXT_PUBLIC_FIREBASE_API_KEY=YOUR_API_KEY_HERE
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID=YOUR_WEB_APP_ID
\`\`\`

**Step 4: Restart Your Development Server**
- This is the most important step.
- Stop your server (press \`Ctrl+C\` in your terminal).
- Start it again (\`npm run dev\`).

After restarting, this guide will disappear and the login form will become active.
`;
