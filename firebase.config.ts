import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

// Your Firebase configuration
// Replace these values with your actual Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyDnPTTW7llCL0-J_AUaxsifVdMSKMA664w",
  authDomain: "spinny-9eecf.firebaseapp.com",
  projectId: "spinny-9eecf",
  storageBucket: "spinny-9eecf.firebasestorage.app",
  messagingSenderId: "251039777037",
  appId: "1:251039777037:web:f1394f6eb16d50b7aff044",
  measurementId: "G-593GPP35PS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Initialize Cloud Functions
export const functions = getFunctions(app);

// Connect to emulator in development (commented out for now)
// if (__DEV__) {
//   connectFunctionsEmulator(functions, 'localhost', 5001);
// }

export default app;
