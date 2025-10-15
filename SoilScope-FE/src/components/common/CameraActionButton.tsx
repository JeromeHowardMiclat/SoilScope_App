import React, { useState } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  View,
  Modal,
  Text,
  Pressable
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function CameraActionButton() {
  const navigation = useNavigation();
  const [showModal, setShowModal] = useState(false);

  const handleSelectMode = (mode: 'plant' | 'soil') => {
    setShowModal(false);
    navigation.navigate('CameraCapture', {
      isLoggedIn: true,
      scanMode: mode
    });
  };

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        style={styles.mainButton}
        onPress={() => setShowModal(true)}
      >
        <MaterialIcons name="photo-camera" size={48} color="#FFEAD8" />
      </TouchableOpacity>

      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>What do you want to scan?</Text>
            <View style={styles.buttonRow}>
              <Pressable
                style={[styles.choiceButton, styles.plant]}
                onPress={() => handleSelectMode('plant')}
              >
                <Text style={styles.choiceText}>Plant</Text>
              </Pressable>
              <Pressable
                style={[styles.choiceButton, styles.soil]}
                onPress={() => handleSelectMode('soil')}
              >
                <Text style={styles.choiceText}>Soil</Text>
              </Pressable>
            </View>
            <Pressable onPress={() => setShowModal(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 40,
    backgroundColor: 'transparent',
    width: 72,
    height: 72,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainButton: {
    backgroundColor: '#4CAF50',
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFEAD8',
    borderRadius: 16,
    padding: 24,
    width: '95%',
    alignItems: 'center',
    elevation: 10,
    borderColor: '#4CAF50',
    borderWidth: 2,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20,
    color: '#333',
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 16,
  },
  choiceButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  plant: {
    backgroundColor: '#4CAF50',
  },
  soil: {
    backgroundColor: '#4CAF50',
  },
  choiceText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelText: {
    color: '#888',
    fontSize: 14,
    marginTop: 8,
    textDecorationLine: 'underline',
  },
});
