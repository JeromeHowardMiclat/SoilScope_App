import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Dimensions,
  StyleSheet,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/type';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import BackButton from '../../components/common/BackButton';
import AuthCard from '../../components/auth/AuthCard';
import InputField from '../../components/auth/InputField';
import FeedbackMessage from '../../components/auth/FeedbackMessage';

const { width, height } = Dimensions.get('window');
const db = getFirestore();

type RegisterScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Register'>;
type RegisterScreenRouteProp = RouteProp<RootStackParamList, 'Register'>;

interface Props {
  navigation: RegisterScreenNavigationProp;
  route: RegisterScreenRouteProp;
}

const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const errorTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const setTimedError = (message: string) => {
    setError(message);
    if (errorTimeoutRef.current) {
      clearTimeout(errorTimeoutRef.current);
    }
    const baseTime = 3000;
    const extraTime = message.length > 40 ? 2000 : message.length > 25 ? 1000 : 0;
    const timeout = baseTime + extraTime;
    errorTimeoutRef.current = setTimeout(() => {
      setError('');
      errorTimeoutRef.current = null;
    }, timeout);
  };

  const handleRegister = async () => {
    setError('');
    setSuccessMessage('');

    if (!username || !email || !password || !confirmPassword) {
      setTimedError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setTimedError('Passwords do not match');
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: username });

      const userRef = doc(db, 'users', userCredential.user.uid);
      await setDoc(userRef, { username, email });

      const usernameRef = doc(db, 'usernames', username.trim().toLowerCase());
      await setDoc(usernameRef, { email });

      setSuccessMessage('Account created successfully!');
      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'LoggedInHome', params: { username } }],
        });
      }, 1200);
    } catch (err: any) {
      switch (err.code) {
        case 'auth/email-already-in-use':
          setTimedError('Email is already in use');
          break;
        case 'auth/invalid-email':
          setTimedError('Invalid email format');
          break;
        case 'auth/weak-password':
          setTimedError('Password should be at least 6 characters');
          break;
        default:
          setTimedError('Registration failed. Please try again.');
      }
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <BackButton />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
          style={{ flex: 1, justifyContent: 'center', backgroundColor: 'transparent' }}
        >
          <AuthCard>
            <Text style={styles.title}>
              <Text>Register</Text>
            </Text>

            <InputField
              label="Username"
              value={username}
              onChangeText={setUsername}
              placeholder="Choose a username"
              autoCapitalize="none"
              showClear
            />

            <InputField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              showClear
            />

            <InputField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Create a password"
              secureTextEntry
              showClear={false}
            />

            <InputField
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Re-enter your password"
              secureTextEntry
              showClear={false}
            />

            {error && <FeedbackMessage message={error} type="error" />}
            {successMessage && <FeedbackMessage message={successMessage} type="success" />}

            <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
              <Text style={styles.registerButtonText}>REGISTER</Text>
            </TouchableOpacity>
          </AuthCard>
        </KeyboardAvoidingView>
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 15,
    color: '#62CF74',
  },
  registerButton: {
    backgroundColor: '#4CAF50',
    height: 50,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  registerButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default RegisterScreen;
