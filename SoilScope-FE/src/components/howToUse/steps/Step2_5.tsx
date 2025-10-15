import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export default function Step2_5({ onNext, onSkip }) {
  return (
    <>
      <View style={styles.overlay}>
        <Text style={styles.stepLabel}>Step 2.5</Text>
        <Text style={styles.description}>
          You can retake the photo if it’s unclear, or continue to analyze it.
        </Text>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={[styles.modalBtn, styles.retakeBtn]} onPress={onSkip}>
          <Text style={styles.modalBtnText}>Retake</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.modalBtn, styles.continueBtn]} onPress={onNext}>
          <Text style={styles.modalBtnText}>Analyze</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: '40%',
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
  buttonRow: {
    position: 'absolute',
    bottom: 102.5,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 20,
    zIndex: 12,
  },
  modalBtn: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    minWidth: 40,
    alignItems: 'center',
    marginHorizontal: 20,
  },
  retakeBtn: {
    backgroundColor: '#444',
    borderWidth: 3,
    borderColor: 'orange',
  },
  continueBtn: {
    backgroundColor: '#4CAF50',
    borderWidth: 3,
    borderColor: 'orange',
  },
  modalBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
