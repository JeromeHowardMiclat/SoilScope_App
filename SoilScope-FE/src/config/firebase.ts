// src/config/firebase.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore'; // ⬅️ Added Firestore import

const firebaseConfig = {
  apiKey: 'AIzaSyDsZ_t62qCg7w5rlCDRIlOvNMiVdj7CmaM',
  authDomain: 'soilscope-aa92b.firebaseapp.com',
  projectId: 'soilscope-aa92b',
};

const firebaseApp = initializeApp(firebaseConfig);

export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp); // ⬅️ Export Firestore instance
