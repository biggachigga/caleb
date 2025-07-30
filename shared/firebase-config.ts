// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDyuCNK0GU9dUc7yvLQ472QnXphW2UtC6s",
  authDomain: "argoai-4c234.firebaseapp.com",
  projectId: "argoai-4c234",
  storageBucket: "argoai-4c234.firebasestorage.app",
  messagingSenderId: "749719622788",
  appId: "1:749719622788:web:582b2aaf6dccead24c1ed1",
  measurementId: "G-9EX5P2XLE3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Initialize Analytics (only in browser environment)
let analytics: any = null;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

export { analytics };