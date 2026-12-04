import { initializeApp } from 'firebase/app';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBpgoRqr_Dp-h6F5PTf2za6D5kdWZxZC8E",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "recipe-site-d3633.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "recipe-site-d3633",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "recipe-site-d3633.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "598937473297",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:598937473297:web:32c1ea0c73bd768dacbcb0",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-HQCNNV53Q9"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore with offline persistence support
export const db = getFirestore(app);

// Initialize Firebase Authentication
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export default app;

