export { initializeApp } from 'firebase/app';
export {
  getAuth, connectAuthEmulator, setPersistence, browserLocalPersistence, browserSessionPersistence,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged,
  sendPasswordResetEmail, confirmPasswordReset, verifyPasswordResetCode, sendEmailVerification, updateProfile, deleteUser,
} from 'firebase/auth';
export { getFirestore, connectFirestoreEmulator, doc, getDoc, setDoc, deleteDoc, writeBatch, serverTimestamp } from 'firebase/firestore/lite';
