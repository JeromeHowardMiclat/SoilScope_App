import React from 'react';
import {
  View,
  Text,
  Image,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/type';
import useProfileEdit from '../../services/userProfileEdit';
import BackButton from '../../components/common/BackButton';
import InputField from '../../components/auth/InputField';
import FeedbackMessage from '../../components/auth/FeedbackMessage';

const { width, height } = Dimensions.get('window');

export default function ProfileEditScreen() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const {
    username,
    email,
    pendingEmail,
    error,
    successMessage,
    setUsername,
    setEmail,
    handleSave,
  } = useProfileEdit();

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <BackButton />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
          style={{ flex: 1, justifyContent: 'center' }}
        >
          <View style={styles.card}>
            <Text style={styles.title}>
              <Text>Edit Profile</Text>
            </Text>

            <InputField
              label="Username"
              value={username}
              onChangeText={setUsername}
              placeholder="Enter username"
              autoCapitalize="none"
              showClear
            />

            <InputField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="Enter email"
              keyboardType="email-address"
              autoCapitalize="none"
              showClear
            />

            {pendingEmail && <Text style={styles.pendingText}>(pending verification)</Text>}
            {error && <FeedbackMessage message={error} type="error" />}
            {successMessage && <FeedbackMessage message={successMessage} type="success" />}

            <TouchableOpacity
              style={styles.passwordButton}
              onPress={() => navigation.navigate('ForgotPassword', { mode: 'reset' })}
            >
              <Text style={styles.passwordButtonText}>NEW PASSWORD</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.saveButton, (!username.trim() || !email.trim()) && { opacity: 0.5 }]}
              onPress={handleSave}
              disabled={!username.trim() || !email.trim()}
            >
              <Text style={styles.saveButtonText}>SAVE</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent', // ✅ allows global background to show
  },
  card: {
    backgroundColor: 'rgba(255, 234, 216, 0.9)', // ✅ softened for background bleed
    borderRadius: 20,
    padding: 25,
    width: width * 0.80,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    marginBottom: 16,
    textAlign: 'center',
    color: '#62CF74',
  },
  pendingText: {
    fontSize: 12,
    color: '#FFA000',
    marginTop: 4,
    textAlign: 'center',
  },
  passwordButton: {
    marginTop: 18,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    borderRadius: 10,
  },
  passwordButtonText: {
    color: '#2E7D32',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  saveButton: {
    marginTop: 18,
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
