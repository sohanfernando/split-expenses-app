import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore, collection, addDoc, updateDoc, doc, getDocs, query, where, deleteDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDkwL2FNy-_zCCpSXoRJ9sEbEFYSphDxkQ",
  authDomain: "split-app-e6b42.firebaseapp.com",
  projectId: "split-app-e6b42",
  storageBucket: "split-app-e6b42.firebasestorage.app",
  messagingSenderId: "774807215214",
  appId: "1:774807215214:web:e6de67e73414772ee75a7f",
  measurementId: "G-YZKX53BKSS"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Firestore functions
export const saveExpense = async (expense) => {
  try {
    const docRef = await addDoc(collection(db, "expenses"), {
      ...expense,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    return { id: docRef.id, ...expense };
  } catch (error) {
    console.error("Error saving expense:", error);
    throw error;
  }
};

export const updateExpense = async (expenseId, updates) => {
  try {
    const expenseRef = doc(db, "expenses", expenseId);
    await updateDoc(expenseRef, {
      ...updates,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error updating expense:", error);
    throw error;
  }
};

export const getExpenses = async (userId) => {
  try {
    // Temporarily removed orderBy to avoid index requirement
    // TODO: Add index for createdBy (Ascending) + createdAt (Descending)
    const q = query(
      collection(db, "expenses"),
      where("createdBy", "==", userId)
      // orderBy("createdAt", "desc") // Uncomment after creating index
    );
    const querySnapshot = await getDocs(q);
    const expenses = [];
    querySnapshot.forEach((doc) => {
      expenses.push({ id: doc.id, ...doc.data() });
    });
    // Sort in memory as temporary solution
    return expenses.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch (error) {
    console.error("Error getting expenses:", error);
    throw error;
  }
};

export const deleteExpense = async (expenseId) => {
  try {
    await deleteDoc(doc(db, "expenses", expenseId));
  } catch (error) {
    console.error("Error deleting expense:", error);
    throw error;
  }
};