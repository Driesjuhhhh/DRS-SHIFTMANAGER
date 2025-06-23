import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getDatabase } from 'firebase/database'

const firebaseConfig = {
  databaseURL: 'https://jh-sungarden-shiftmanager-default-rtdb.europe-west1.firebasedatabase.app',
  apiKey: "AIzaSyDQaenWR0OopeOlB2OI9DMO6bCnYCfVJQc",
  authDomain: "jh-sungarden-shiftmanager.firebaseapp.com",
  projectId: "jh-sungarden-shiftmanager",
  storageBucket: "jh-sungarden-shiftmanager.firebasestorage.app",
  messagingSenderId: "817327335362",
  appId: "1:817327335362:web:8c9537ff33f0305e30d85b",
  measurementId: "G-9LX89CKHE3"
};

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getDatabase(app)