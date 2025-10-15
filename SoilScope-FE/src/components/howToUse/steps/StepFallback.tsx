import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export default function StepFallback({ step, description, onNext, onSkip, position }) {
  const isCentered = position === 'center';

  return (
    <View style={[styles.overlay, isCentered && styles.centeredOverlay]}>
      <MaterialIcons name="keyboard-arrow-down" size={48} color="#4CAF50" style={styles.arrow} />
      <Text style={styles.stepLabel}>Step {step}</Text>
      <Text style={styles.description}>{description}</Text>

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
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    bottom: 130,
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
  centeredOverlay: {
    top: '40%',
    bottom: undefined,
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
