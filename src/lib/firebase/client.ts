"use client";
import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import {
  getFirestore,
  connectFirestoreEmulator,
  initializeFirestore,
  type Firestore,
} from "firebase/firestore";

export const localFirebase =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_PROBE_EMULATORS === "true";

/** Public web configuration (safe to ship). Security comes from firestore.rules. */
export function firebaseConfigured() {
  return localFirebase || Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY);
}

function app(): FirebaseApp {
  if (localFirebase) {
    return (
      getApps().find((app) => app.name === "probe-local") ??
      initializeApp(
        {
          projectId: "demo-probe-local",
          apiKey: "demo-probe-local",
          authDomain: "demo-probe-local.firebaseapp.com",
        },
        "probe-local",
      )
    );
  }
  if (!firebaseConfigured())
    throw new Error(
      "Firebase is not configured. Add the NEXT_PUBLIC_FIREBASE_* values to .env.local.",
    );
  return (
    getApps().find((app) => app.name === "[DEFAULT]") ??
    initializeApp({
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    })
  );
}

let db: Firestore | null = null;
export function clientAuth() {
  const auth = getAuth(app());
  if (localFirebase && !auth.emulatorConfig) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", {
      disableWarnings: true,
    });
  }
  return auth;
}
export function clientDb() {
  if (db) return db;
  try {
    db = initializeFirestore(app(), { ignoreUndefinedProperties: true });
  } catch {
    db = getFirestore(app());
  }
  if (localFirebase) connectFirestoreEmulator(db, "127.0.0.1", 8085);
  return db;
}
