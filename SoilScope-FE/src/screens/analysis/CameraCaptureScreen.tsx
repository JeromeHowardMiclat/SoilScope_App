import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  Text,
  Alert,
  Dimensions
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import OverlayStep from '../../components/howToUse/OverlayStep';
import { useIsFocused } from '@react-navigation/native';
import BackButton from '../../components/common/BackButton';

const { width, height } = Dimensions.get('window');

export default function CameraCaptureScreen({ route, navigation }) {
  const {
    isLoggedIn = false,
    tutorialStep = null,
    scanMode = 'soil' // ✅ default to soil if not provided
  } = route.params || {};

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);
  const isFocused = useIsFocused();

  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const isTutorial = tutorialStep !== null;

  useEffect(() => {
    if (isTutorial && tutorialStep === 2 && capturedUri) {
      navigation.setParams({ tutorialStep: 2.5 });
    }
  }, [capturedUri]);

  if (!permission) return null;

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <TouchableOpacity onPress={requestPermission} style={styles.permissionBtn}>
          <Text style={styles.permissionText}>Grant Camera Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePicture = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync();
      setCapturedUri(photo.uri);
      setShowPreview(true);
    } catch (e) {
      Alert.alert('Capture error', String(e));
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1
    });
    if (!result.canceled) {
      setCapturedUri(result.assets[0].uri);
      setShowPreview(true);
    }
  };

  const handleContinue = () => {
    setShowPreview(false);
    navigation.navigate('ResultsScreen', {
      imageUri: capturedUri,
      isLoggedIn,
      scanMode // ✅ pass scanMode to ResultsScreen
    });
  };

  const handleContinueTutorial = () => {
    setShowPreview(false);
    navigation.navigate('ResultsScreen', {
      imageUri: capturedUri,
      tutorialStep: 3,
      isLoggedIn,
      scanMode // ✅ pass scanMode to ResultsScreen
    });
  };

  const handleRetake = () => {
    setCapturedUri(null);
    setShowPreview(false);
    if (isTutorial) {
      navigation.setParams({ tutorialStep: 2 });
    }
  };

  return (
    <View style={styles.container}>
      <BackButton />

      <View style={styles.previewWrapper}>
        {!capturedUri && isFocused && (
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing="back"
            enableTorch={torchOn}
          />
        )}
        {capturedUri && !showPreview && (
          <Image source={{ uri: capturedUri }} style={styles.previewImage} />
        )}
      </View>
      <Text style={{ textAlign: 'center', marginTop: 10, fontWeight: '600', color: '#4CAF50' }}>
        Mode: {scanMode}
      </Text>

      <View style={styles.bottomBar}>
        <TouchableOpacity onPress={pickImage}>
          <Ionicons name="images" size={32} color="#4CAF50" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
          <Ionicons name="camera" size={36} color="#4CAF50" />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setTorchOn(v => !v)}>
          <Ionicons name="flash" size={32} color={torchOn ? '#FFD700' : '#4CAF50'} />
        </TouchableOpacity>
      </View>

      {isTutorial && tutorialStep === 2 && !capturedUri && (
        <OverlayStep
          step={2}
          description="This next image will be used as an example only — not a real analysis. Tap next to continue."
          onNext={() => navigation.setParams({ tutorialStep: 2.5 })}
          onSkip={() => navigation.navigate('Home')}
          position="center"
        />
      )}

      {showPreview && (
        <View style={styles.ModalContainer}>
          <Image source={{ uri: capturedUri || '' }} style={styles.modalImage} />
          <View style={styles.modalButtons}>
            <TouchableOpacity style={[styles.modalBtn, styles.retakeBtn]} onPress={handleRetake}>
              <Text style={styles.modalBtnText}>Retake</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalBtn, styles.continueBtn]}
              onPress={isTutorial ? handleContinueTutorial : handleContinue}
            >
              <Text style={styles.modalBtnText}>Analyze</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {isTutorial && tutorialStep === 2.5 && showPreview && (
        <OverlayStep
          step={2.5}
          description="You can retake the photo if it’s unclear, or continue to analyze it."
          onNext={handleContinueTutorial}
          onSkip={handleRetake}
          position="center"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  permissionBtn: { backgroundColor: '#297735', padding: 12, borderRadius: 8 },
  permissionText: { color: '#fff', fontSize: 16 },
  previewWrapper: {
    flex: 1,
    marginHorizontal: 25,
    marginTop: 125,
    marginBottom: 125,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 234, 216, 0.9)',
    borderWidth: 3,
    borderColor: '#FFEAD8',
  },
  camera: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  previewImage: { flex: 1, resizeMode: 'cover' },
  bottomBar: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center'
  },
  captureButton: {
    position: 'absolute',
    bottom: 40,
    backgroundColor: '#FFEAD8',
    width: 70,
    height: 70,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  ModalContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width,
    height,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 10
  },
  modalImage: {
    width: '100%',
    height: '70%',
    resizeMode: 'contain',
    borderRadius: 12,
    marginBottom: 20
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '70%'
  },
  modalBtn: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8
  },
  retakeBtn: { backgroundColor: '#444' },
  continueBtn: { backgroundColor: '#4CAF50' },
  modalBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  }
});
