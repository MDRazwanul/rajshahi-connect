import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDVJsrql2gyDTy2dJhlTWYggWMTbNe3oto",
  authDomain: "rajshahi-connect.firebaseapp.com",
  projectId: "rajshahi-connect",
  storageBucket: "rajshahi-connect.firebasestorage.app",
  messagingSenderId: "1059478457827",
  appId: "1:1059478457827:web:e852c206d2ac7fd720a4d6",
  measurementId: "G-KB8TE8XS0X"
};

// This line prevents the "already exists" error
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getFirestore(app);
export const auth = getAuth(app);