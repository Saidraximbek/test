import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "AIzaSyDiCQ9YneDMHDjPgUVN8Vawx0GQdBbK1kM",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "test-math-e0a09.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "test-math-e0a09",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "test-math-e0a09.firebasestorage.app",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "1011149084142",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:1011149084142:web:56bf1bc078c7ab0ce36aff",
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)