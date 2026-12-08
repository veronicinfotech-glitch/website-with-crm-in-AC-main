import { initializeApp, getApps, getApp } from "firebase/app";
import { 
    getAuth, 
    GoogleAuthProvider, 
    signInWithPopup, 
    signOut, 
    onAuthStateChanged 
} from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

// Web app's Firebase configuration
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBgQphs0Ggo5bIkRbuTuW51aZQI2X5wU8g",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "my-website-ba5a7.firebaseapp.com",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "my-website-ba5a7",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "my-website-ba5a7.firebasestorage.app",
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "210747609107",
    appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:210747609107:web:066841f0b145e022af2fe6",
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-E93C8V6F6H"
};

// Initialize Firebase singleton
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Authentication
const auth = getAuth(app);

// Configure Google OAuth Provider
const googleProvider = new GoogleAuthProvider();
// Force account selection dialog so users can pick from their real Google accounts
googleProvider.setCustomParameters({
    prompt: 'select_account'
});

// Conditionally initialize Firebase Analytics if supported in the browser
let analytics = null;
if (typeof window !== 'undefined') {
    isSupported().then((supported) => {
        if (supported) {
            analytics = getAnalytics(app);
        }
    }).catch(() => {
        // Analytics not supported or blocked, continue gracefully
    });
}

export { 
    app, 
    auth, 
    googleProvider, 
    signInWithPopup, 
    signOut, 
    onAuthStateChanged, 
    analytics 
};
export default app;
