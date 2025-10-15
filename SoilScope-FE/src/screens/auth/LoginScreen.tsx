import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Image,
  Dimensions,
  StyleSheet,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/type';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { auth } from '../../config/firebase';
import { saveItem, TokenKey } from '../../utils/tokenStorage';
import BackButton from '../../components/common/BackButton';
import AuthCard from '../../components/auth/AuthCard';
import InputField from '../../components/auth/InputField';
import FeedbackMessage from '../../components/auth/FeedbackMessage';

const { width, height } = Dimensions.get('window');
const db = getFirestore();

type LoginScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Login'>;
type LoginScreenRouteProp = RouteProp<RootStackParamList, 'Login'>;

interface Props {
  navigation: LoginScreenNavigationProp;
  route: LoginScreenRouteProp;
}

const LoginScreen: React.FC<Props> = ({ navigation, route }) => {
  const returnTo = route?.params?.returnTo;
  const params = route?.params?.params;

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const errorTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      setIdentifier('');
      setPassword('');
      setError('');
      setSuccessMessage('');
    };
  }, []);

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

  const handleBack = () => {
    if (returnTo) {
      navigation.navigate(returnTo as keyof RootStackParamList, params || {});
    } else {
      navigation.goBack();
    }
  };

  const handleLogin = async () => {
    setError('');
    setSuccessMessage('');

    if (!identifier || !password) {
      setTimedError('Please enter your email/username and password');
      return;
    }

    let emailToUse = identifier;

    if (!identifier.includes('@')) {
      try {
        const normalizedUsername = identifier.trim().toLowerCase().replace(/\s+/g, '');
        const ref = doc(db, 'usernames', normalizedUsername);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          setTimedError('No account found with that username');
          return;
        }
        emailToUse = snap.data().email;
      } catch {
        setTimedError('Unable to check username — please try again later');
        return;
      }
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, emailToUse, password);
      await auth.currentUser?.reload();
      let username = auth.currentUser?.displayName;

      if (!username) {
        try {
          const userDoc = await getDoc(doc(db, 'users', auth.currentUser!.uid));
          if (userDoc.exists()) {
            username = userDoc.data().username || userDoc.data().name;
          }
        } catch {
          console.warn('Could not fetch username from Firestore');
        }
      }

      const token = await userCredential.user.getIdToken();
      await saveItem(TokenKey.ID_TOKEN, token);

      setSuccessMessage('Login Successful!');
      setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'LoggedInHome', params: { username } }],
        });
      }, 1200);
    } catch (authErr: any) {
      switch (authErr.code) {
        case 'auth/invalid-email':
          setTimedError('Invalid email format');
          break;
        case 'auth/user-disabled':
          setTimedError('This account has been disabled');
          break;
        case 'auth/user-not-found':
          setTimedError('No account found with that email/username');
          break;
        case 'auth/wrong-password':
          setTimedError('Incorrect password');
          break;
        case 'auth/too-many-requests':
          setTimedError('Too many attempts. Please try again later');
          break;
        case 'auth/network-request-failed':
          setTimedError('Network error. Check your connection and try again');
          break;
        case 'auth/invalid-credential':
          setTimedError('Incorrect password');
          break;
        default:
          setTimedError('Login failed. Please try again.');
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
          style={{ flex: 1, justifyContent: 'center' }}
        >
          <AuthCard>
            <Text style={styles.title}>
              <Text style={styles.brand}>Soil</Text>
              <Text style={styles.brandAccent}>Scope</Text>
            </Text>

            <InputField
              label="Email or Username"
              value={identifier}
              onChangeText={setIdentifier}
              placeholder="Enter your email or username"
              autoCapitalize="none"
              showClear
            />

            <InputField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry={!showPassword}
              showClear={false}
            />

            {error && <FeedbackMessage message={error} type="error" />}
            {successMessage && <FeedbackMessage message={successMessage} type="success" />}

            <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
              <Text style={styles.loginButtonText}>LOGIN</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.forgotPassword}
              onPress={() => navigation.navigate('ForgotPassword', { mode: 'forgot' })}
            >
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.register}
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.registerText}>Don't have an account?</Text>
            </TouchableOpacity>
          </AuthCard>
        </KeyboardAvoidingView>
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontSize: 36,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 20,
  },
  brand: { color: '#4D3113' },
  brandAccent: { color: '#62CF74' },
  loginButton: {
    backgroundColor: '#4CAF50',
    height: 50,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  forgotPassword: {
    marginTop: 20,
    alignSelf: 'center',
  },
  forgotPasswordText: {
    color: '#666',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  register: {
    marginTop: 15,
    alignSelf: 'center',
  },
  registerText: {
    color: '#666',
    fontSize: 14,
  },
});

export default LoginScreen;
