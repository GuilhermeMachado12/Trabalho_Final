import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, Timestamp } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyALnHvqwemyBkTw0OqpVIpfVpqwoA0X2po",
    authDomain: "trabalhofinal-c2fc6.firebaseapp.com",
    projectId: "trabalhofinal-c2fc6",
    storageBucket: "trabalhofinal-c2fc6.firebasestorage.app",
    messagingSenderId: "741947499355",
    appId: "1:741947499355:web:a1834d9e94ad03159e307e"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
export const auth = getAuth(app);

export { db,  Timestamp };