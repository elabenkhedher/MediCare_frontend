import { initializeApp, getApps, getApp } from "firebase/app";
import { getMessaging, isSupported } from "firebase/messaging";

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
// Check if config is valid (at least has projectId and apiKey)
const configValid = firebaseConfig.projectId && firebaseConfig.apiKey;

let app: any = null;
if (configValid) {
    try {
        app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    } catch (e) {
        console.error("Firebase initialization failed:", e);
    }
} else {
    // Only warn in development or if expected
    if (process.env.NODE_ENV === 'development') {
        console.warn("Firebase configuration missing or incomplete. Notifications will be disabled.");
    }
}

// Initialize Messaging
let messaging: any = null;

if (typeof window !== "undefined" && app) {
    isSupported().then((supported) => {
        if (supported) {
            try {
                messaging = getMessaging(app);
            } catch (e) {
                console.error("Firebase messaging initialization failed:", e);
            }
        }
    }).catch(err => {
        console.error("Firebase isSupported check failed:", err);
    });
}

export { app, messaging };
