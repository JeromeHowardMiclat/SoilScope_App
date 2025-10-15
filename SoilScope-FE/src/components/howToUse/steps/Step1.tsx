import React from 'react';
import { View, Text, TouchableOpacity, Dimensions, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export default function Step1({ onNext, onSkip }) {
  const navigation = useNavigation();

  const handleFakeCameraPress = () => {
    navigation.navigate('CameraCapture', { tutorialStep: 2, isLoggedIn: false });
  };

  return (
    <>
      <TouchableOpacity style={styles.fakeButton} onPress={handleFakeCameraPress}>
        <MaterialIcons name="photo-camera" size={48} color="#FFEAD8" />
      </TouchableOpacity>

      <View style={styles.overlay}>
        <MaterialIcons name="keyboard-arrow-down" size={48} color="#43C559" style={styles.arrow} />
        <Text style={styles.stepLabel}>Step 1</Text>
        <Text style={styles.description}>
          Tap the camera button to take a sample photo. This is just a demo — no real analysis yet.
        </Text>

        <View style={styles.actions}>
          <TouchableOpacity onPress={onSkip} style={styles.skip}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onNext} style={styles.next}>
            <MaterialIcons name="arrow-forward" size={24} color="#fff" />
            <Text style={styles.nextText}>Next</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  fakeButton: {
    position: 'absolute',
    bottom: 40,
    left: width / 2 - 36,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#43C559',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 11,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
    borderWidth: 3,
    borderColor: 'orange',
  },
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
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  skip: { paddingVertical: 8, paddingHorizontal: 12 },
  skipText: { color: '#C62828', fontWeight: '600', fontSize: 16 },
  next: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  nextText: { color: '#fff', fontWeight: '700', fontSize: 16, marginLeft: 6 },
});
