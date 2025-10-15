import React, { useEffect, useState } from 'react';
import { View, ImageBackground, StatusBar, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-react-native'; // React Native backend

import AppNavigator from './src/navigation/AppNavigator';
import { loadModel, ModelType } from './src/utils/loadModel';

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [model, setModel] = useState<tf.LayersModel | null>(null);
  const [selectedModel, setSelectedModel] = useState<ModelType>('soil'); // or 'plant'

  useEffect(() => {
    async function init() {
      try {
        console.log('Initializing TensorFlow.js...');
        await tf.ready();
        await tf.setBackend('cpu'); // ✅ force CPU backend
        console.log('TensorFlow backend set to CPU');

        const loadedModel = await loadModel(selectedModel);
        setModel(loadedModel);
        setIsReady(true);
      } catch (err) {
        console.error('TensorFlow initialization failed:', err);
      }
    }

    init();
  }, [selectedModel]);

  if (!isReady)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={{ marginTop: 10, fontSize: 16 }}>Loading {selectedModel} model...</Text>
      </View>
    );

  return (
    <SafeAreaProvider>
      <ImageBackground
        source={require('./assets/images/Background.png')}
        style={styles.background}
        resizeMode="cover"
      >
        <StatusBar hidden />
        <View style={styles.overlay}>
          <AppNavigator model={model} setSelectedModel={setSelectedModel} />
        </View>
      </ImageBackground>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: '#fff' },
  overlay: { flex: 1, backgroundColor: 'transparent' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
});
