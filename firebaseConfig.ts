import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Replace the following with your app's Firebase project configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAvrGJcks2RCaUWr-z9CLVua6OWxyEuXNQ",
  authDomain: "mutual-fund-tracker-1b526.firebaseapp.com",
  projectId: "mutual-fund-tracker-1b526",
  storageBucket: "mutual-fund-tracker-1b526.firebasestorage.app",
  messagingSenderId: "310560904795",
  appId: "1:310560904795:web:d598b378e21c5a2ebad17e",
  measurementId: "G-2QS6EGDGJ7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);