import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBGMF0KYy0dM-71Y6L1PzJXlUTn6NB4wk",
  authDomain: "verifinz.firebaseapp.com",
  projectId: "verifinz",
  storageBucket: "verifinz.firebasestorage.app",
  messagingSenderId: "590461787480",
  appId: "1:590461787480:web:5ad9280cc8515dfed0192d",
  measurementId: "G-RZGHEV9HR0"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);