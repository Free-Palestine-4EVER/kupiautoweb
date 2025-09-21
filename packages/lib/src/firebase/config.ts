import { initializeApp, getApps } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getMessaging, isSupported } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase app
function createFirebaseApp() {
  try {
    // Skip Firebase initialization if API key is not properly configured
    if (!firebaseConfig.apiKey || firebaseConfig.apiKey === 'YOUR_KEY') {
      console.warn('Firebase not configured. Running in demo mode.');
      return null;
    }
    return getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  } catch (error) {
    console.error('Error initializing Firebase:', error);
    console.warn('Running in demo mode without Firebase.');
    return null;
  }
}

const firebaseApp = createFirebaseApp();

// Auth
export const auth = firebaseApp ? getAuth(firebaseApp) : null;

// Firestore
export const db = firebaseApp ? getFirestore(firebaseApp) : null;

// Storage
export const storage = firebaseApp ? getStorage(firebaseApp) : null;

// Messaging (optional, for web push notifications)
let messaging: any = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      messaging = getMessaging(firebaseApp);
    }
  });
}
export { messaging };

// Connect to emulators in development
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
  try {
    // Only connect to emulators if not already connected
    const authConfig = (auth as any).config;
    if (!authConfig?.emulator) {
      connectAuthEmulator(auth, 'http://localhost:9099');
    }
    // Note: Uncomment these if you're running Firebase emulators locally
    // connectFirestoreEmulator(db, 'localhost', 8080);
    // connectStorageEmulator(storage, 'localhost', 9199);
  } catch (error) {
    console.warn('Firebase emulator connection failed:', error);
  }
}

export { firebaseApp };
export default firebaseApp;