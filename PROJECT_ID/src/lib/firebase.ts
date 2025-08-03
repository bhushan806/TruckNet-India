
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
## Action Required: Connect Your Firebase Project

The login system is offline. To fix this, please follow these steps carefully. The most common errors are **not creating the database (Step 2)** and **not restarting the server (Step 4)**.

---

### Step 1: Create the \`.env.local\` File

- In your project's **root directory** (the same level as \`package.json\`), create a new file named exactly \`.env.local\`.
- **Important:** Do NOT place this file inside the \`src\` folder.

---

### Step 2: Create the Firestore Database (Most Common Error)

This step is **CRUCIAL**. The "client is offline" error happens if the database does not exist.

- In the Firebase Console, go to the **Build** menu on the left and click **Firestore Database**.
- Click the **Create database** button.
- A wizard will pop up. Choose to **Start in test mode**. This is important for now so the app can write data.
- Select a location for your database (pick one close to you).
- Click **Enable**. This process might take a minute.

---

### Step 3: Get and Add Your Firebase Keys

- In the Firebase Console, click the **Project Overview** gear icon ⚙️ and go to **Project settings**.
- Scroll down to the **Your apps** card. If you don't have a web app, create one by clicking the \`</>\` (Web) icon.
- Find your web app and in its settings, look for the **SDK setup and configuration** section and select **Config**.
- You will see a block of code with your project's keys. **Copy the values** into your \`.env.local\` file, like the example below.

\`\`\`
# Paste this into your .env.local file

NEXT_PUBLIC_FIREBASE_API_KEY=YOUR_API_KEY_HERE
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID_HERE
NEXT_PUBLIC_FIREBASE_APP_ID=YOUR_APP_ID_HERE
\`\`\`
- **Replace ALL placeholder values** (like \`YOUR_API_KEY_HERE\`) with the actual keys from your Firebase project.

---

### Step 4: Restart Your Development Server (Final, Critical Step)

Your app only reads the \`.env.local\` file when it starts. You **MUST** restart it for the changes to take effect.

- In your terminal, stop the server by pressing **Ctrl + C**.
- Start it again by running the command: \`npm run dev\`.

After a successful restart, this guide will disappear and the login form will be active.
`;
