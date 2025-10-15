import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function Step3({ onNext, isLoggedIn }) {
  const navigation = useNavigation();

  const handleDone = () => {
    if (isLoggedIn) {
      navigation.navigate('LoggedInHome');
    } else {
      navigation.navigate('Home');
    }
  };

  return (
    <View style={styles.overlay}>
      <MaterialIcons name="keyboard-arrow-down" size={48} color="#4CAF50" style={styles.arrow} />
      <Text style={styles.stepLabel}>Step 3</Text>
      <Text style={styles.description}>
        Here you can view your soil report. You need to be signed in to save the report.
      </Text>

      <TouchableOpacity style={styles.doneButton} onPress={handleDone}>
        <Text style={styles.doneText}>Done</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: '35%',
    left: 20,
    right: 20,
    backgroundColor: '#FFF8E1',
    borderColor: '#4CAF50',
    borderWidth: 2,
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    elevation: 12,
    zIndex: 12,
  },
  arrow: { marginBottom: 4 },
  stepLabel: {
    color: '#2E7D32',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  description: {
    color: '#333',
    fontSize: 18,
    lineHeight: 24,
    marginBottom: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  doneButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  doneText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
