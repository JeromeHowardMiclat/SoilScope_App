import { useState, useEffect, useRef } from 'react';
import { auth, db } from '../config/firebase';
import {
  updateProfile,
  verifyBeforeUpdateEmail,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { useNavigation } from '@react-navigation/native';

export default function useProfileEdit() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [originalUsername, setOriginalUsername] = useState('');
  const [originalEmail, setOriginalEmail] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const errorTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const navigation = useNavigation();

  const setTimedError = (message: string) => {
    setError(message);
    if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
    errorTimeoutRef.current = setTimeout(() => setError(''), 3000);
  };

  const validateInputs = () => {
    if (!username.trim() || !email.trim()) return 'Please enter both fields';
    if (username.length < 3 || username.length > 20) return 'Username must be 3–20 characters';
    if (!/^[a-zA-Z0-9_]+$/.test(username)) return 'No special characters allowed';
    if (!/\S+@\S+\.\S+/.test(email)) return 'Invalid email format';
    return null;
  };

  const checkVerification = async () => {
    const user = auth.currentUser;
    if (!user) return;
    await user.reload();
    const snap = await getDoc(doc(db, 'users', user.uid));
    const data = snap.exists() ? snap.data() : {};
    setUsername(data.username || user.displayName || '');
    setOriginalUsername(data.username || user.displayName || '');
    setEmail(data.pendingEmail || user.email || '');
    setOriginalEmail(user.email || '');
    setPendingEmail(data.pendingEmail || null);
  };

  useEffect(() => {
    checkVerification();
    const unsub = onAuthStateChanged(auth, checkVerification);
    return () => unsub();
  }, []);

  const handleSave = async () => {
    const validationError = validateInputs();
    if (validationError) return setTimedError(validationError);

    if (username === originalUsername && email === originalEmail) {
      return setTimedError('No changes made.');
    }

    try {
      const user = auth.currentUser;
      if (!user) throw new Error('No user');

      const newUsername = username.trim().toLowerCase();
      const oldUsername = originalUsername.trim().toLowerCase();

      if (newUsername !== oldUsername) {
        const taken = await getDoc(doc(db, 'usernames', newUsername));
        if (taken.exists()) return setTimedError('Username already taken');
        await updateProfile(user, { displayName: username });
        await setDoc(doc(db, 'usernames', newUsername), { uid: user.uid, email });
        await deleteDoc(doc(db, 'usernames', oldUsername));
      }

      if (email !== originalEmail) {
        await verifyBeforeUpdateEmail(user, email);
        await setDoc(doc(db, 'users', user.uid), {
          pendingEmail: email,
          pendingEmailRequestedAt: new Date(),
        }, { merge: true });
        setSuccessMessage('Verification link sent. You will be signed out.');
        setTimeout(() => auth.signOut().then(() => navigation.reset({ index: 0, routes: [{ name: 'Login' }] })), 2000);
        return;
      }

      await setDoc(doc(db, 'users', user.uid), {
        username,
        email,
        updatedAt: new Date(),
      }, { merge: true });

      setSuccessMessage('Profile updated successfully.');
      setTimeout(() => navigation.navigate('LoggedInHome'), 1500);
    } catch (err: any) {
      setTimedError(err.message || 'Something went wrong');
    }
  };

  return {
    username,
    email,
    pendingEmail,
    error,
    successMessage,
    setUsername,
    setEmail,
    handleSave,
  };
}
