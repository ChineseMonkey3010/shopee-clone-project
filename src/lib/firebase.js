import { initializeApp, getApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyBrBrtQQTPH9C_YvcQ4WdB2iuRCJfAtrEw",
  authDomain: "shopeecloneproject.firebaseapp.com",
  projectId: "shopeecloneproject",
  storageBucket: "shopeecloneproject.firebasestorage.app",
  messagingSenderId: "449167517554",
  appId: "1:449167517554:web:62a3532e6eda7e37c99feb"
};

// Initialize Firebase only once
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { app, db, auth, storage };