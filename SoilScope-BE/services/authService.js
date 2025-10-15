import admin from '../config/firebaseAdmin.js';
import fetch from 'node-fetch';
import { getFirestore } from 'firebase-admin/firestore';

const db = getFirestore();

export async function registerUser({ email, password, username }) {
  if (!email || !password || !username) throw new Error('Email, password, and username are required');

  const cleanEmail = email.trim().toLowerCase();

  const userRecord = await admin.auth().createUser({
    email: cleanEmail,
    password,
    displayName: username
  });

  await db.collection('users').doc(userRecord.uid).set({
    uid: userRecord.uid,
    email: userRecord.email,
    name: username,
    createdAt: new Date()
  });

  return { uid: userRecord.uid, email: userRecord.email, message: 'User registered successfully.' };
}

export async function loginUser({ email, password }) {
  if (!email || !password) throw new Error('Email and password are required');
  const apiKey = process.env.FIREBASE_API_KEY;
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
        returnSecureToken: true
      })
    }
  );
  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return {
    uid: data.localId,
    idToken: data.idToken,
    refreshToken: data.refreshToken,
    expiresIn: data.expiresIn
  };
}

export async function generateResetCode(email) {
  const cleanEmail = email.trim().toLowerCase();
  await admin.auth().getUserByEmail(cleanEmail);

  const code = Math.floor(100000 + Math.random() * 900000).toString();

  await db.collection('passwordResets').doc(cleanEmail).set({
    code,
    expires: Date.now() + 15 * 60 * 1000
  });

  return code;
}

export async function resetPassword({ email, code, newPassword }) {
  const cleanEmail = email.trim().toLowerCase();

  const docSnap = await db.collection('passwordResets').doc(cleanEmail).get();
  if (!docSnap.exists) throw new Error('No reset request found');

  const { code: storedCode, expires } = docSnap.data();
  if (storedCode !== code) throw new Error('Invalid code');
  if (Date.now() > expires) throw new Error('Code expired');

  const user = await admin.auth().getUserByEmail(cleanEmail);
  await admin.auth().updateUser(user.uid, { password: newPassword });

  await db.collection('passwordResets').doc(cleanEmail).delete();
}

// ⬅️ NEW: Update user profile (username + email)
export async function updateUserProfile({ uid, username, email }) {
  if (!uid || !username || !email) throw new Error('UID, username, and email are required');

  const cleanEmail = email.trim().toLowerCase();

  // 1️⃣ Update Firebase Auth
  await admin.auth().updateUser(uid, {
    displayName: username,
    email: cleanEmail
  });

  // 2️⃣ Update Firestore "users" document
  await db.collection('users').doc(uid).update({
    name: username,
    email: cleanEmail
  });

  // 3️⃣ Update "usernames" mapping
  const usernamesRef = db.collection('usernames');
  const snapshot = await usernamesRef.where('uid', '==', uid).get();
  snapshot.forEach(async (docSnap) => {
    await docSnap.ref.delete();
  });

  await usernamesRef.doc(username).set({
    uid: uid,
    email: cleanEmail
  });

  return { message: 'Profile updated successfully' };
}
