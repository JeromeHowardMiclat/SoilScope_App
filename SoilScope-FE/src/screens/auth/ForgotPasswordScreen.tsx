import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/type';
import { MaterialIcons } from '@expo/vector-icons';
import { auth } from '../../config/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';
import BackButton from '../../components/common/BackButton'; // ✅ added

type ForgotPasswordScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'ForgotPassword'
>;

interface ForgotPasswordScreenProps {
  navigation: ForgotPasswordScreenNavigationProp;
  route: { params?: { mode?: 'forgot' | 'reset' } };
}

const { width, height } = Dimensions.get('window');

const maskEmail = (email: string) => {
  const [user, domain] = email.split('@');
  if (!domain) return email;
  const maskedUser =
    user.length <= 4 ? user[0] + '*'.repeat(Math.max(0, user.length - 1)) : user.slice(0, 4) + '****';
  return `${maskedUser}@${domain}`;
};

const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({ navigation, route }) => {
  const mode = route?.params?.mode || 'forgot';
  const titleText = mode === 'reset' ? 'Reset Password' : 'Forgot Password';

  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<{ text: string; type: 'error' | 'success' | '' }>({
    text: '',
    type: '',
  });
  const [loading, setLoading] = useState(false);
  const messageTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const setTimedMessage = (text: string, type: 'error' | 'success') => {
    setMessage({ text, type });

    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current);
    }

    const baseTime = 3000;
    const extraTime = text.length > 40 ? 2000 : text.length > 25 ? 1000 : 0;
    const timeout = baseTime + extraTime;

    messageTimeoutRef.current = setTimeout(() => {
      setMessage({ text: '', type: '' });
      messageTimeoutRef.current = null;
    }, timeout);
  };

  const handleResetPassword = async () => {
    if (loading) return;
    setMessage({ text: '', type: '' });

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setTimedMessage('Please enter your email', 'error');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(trimmedEmail)) {
      setTimedMessage('Invalid email format', 'error');
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setTimedMessage(
        `If an account exists for ${maskEmail(trimmedEmail)}, a reset link has been sent.`,
        'success'
      );
    } catch (err: any) {
      console.error('Password reset error:', err);
      switch (err.code) {
        case 'auth/invalid-email':
          setTimedMessage('Invalid email format', 'error');
          break;
        case 'auth/network-request-failed':
          setTimedMessage('Network error. Please try again', 'error');
          break;
        case 'auth/too-many-requests':
          setTimedMessage('Too many attempts. Please try again later', 'error');
          break;
        default:
          setTimedMessage('Failed to send reset email. Please try again.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <BackButton />

        <View style={styles.cardWrapper}>
          <View style={styles.card}>
            <Text style={styles.title}>{titleText}</Text>

            <View style={styles.fieldContainer}>
              <Text style={styles.inputLabel}>Email</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter your email"
                  editable={!loading}
                />
                {email.length > 0 && (
                  <TouchableOpacity onPress={() => setEmail('')} disabled={loading}>
                    <MaterialIcons name="close" size={20} color="#888" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {message.text ? (
              <Text
                style={[
                  styles.message,
                  message.type === 'error' ? styles.error : styles.success,
                ]}
              >
                {message.text}
              </Text>
            ) : null}

            <TouchableOpacity
              style={[styles.resetButton, loading && { opacity: 0.7 }]}
              onPress={handleResetPassword}
              disabled={loading}
            >
              <Text style={styles.resetButtonText}>
                {loading ? 'SENDING...' : 'SEND RESET EMAIL'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  cardWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: 'rgba(255, 234, 216, 0.9)',
    marginHorizontal: 40,
    borderRadius: 20,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  title: {
    fontSize: 25,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 15,
    color: '#62CF74',
  },
  fieldContainer: { marginBottom: 10 },
  inputLabel: { fontSize: 16, marginBottom: 8, color: '#000000ff', fontWeight: '500' },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    backgroundColor: '#f9f9f9',
  },
  input: {
    height: 44,
    fontSize: 16,
  },
  resetButton: {
    backgroundColor: '#4CAF50',
    height: 50,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  resetButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  message: {
    textAlign: 'center',
    marginBottom: 10,
    fontSize: 14,
  },
  error: { color: 'red' },
  success: { color: 'green' },
});

export default ForgotPasswordScreen;
