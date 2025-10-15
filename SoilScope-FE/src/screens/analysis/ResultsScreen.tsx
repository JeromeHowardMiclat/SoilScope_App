  import React, { useState, useEffect, useCallback } from 'react';
  import {
    View,
    StyleSheet,
    Image,
    Text,
    Dimensions,
    ScrollView,
    TouchableOpacity,
    Alert,
    BackHandler,
    ActivityIndicator,
  } from 'react-native';
  import { useNavigation, useFocusEffect } from '@react-navigation/native';
  import { BlurView } from 'expo-blur';
  import OverlayStep from '../../components/howToUse/OverlayStep';
  import BackButton from '../../components/common/BackButton';
  import colors from '../../theme/colors';
  import metrics from '../../theme/metrics';
  import { auth } from '../../config/firebase';

  // ✅ TensorFlow React Native backend
  import * as tf from '@tensorflow/tfjs';
  import '@tensorflow/tfjs-react-native';
  import { bundleResourceIO } from '@tensorflow/tfjs-react-native';
  import { loadModel } from '../../utils/loadModel'; // keep your loader

  const { width, height } = Dimensions.get('window');

  // ✅ Labels
  const SOIL_LABELS = ['Alluvial Soil', 'Black Soil', 'Cinder Soil', 'Red Soil'];

  const PLANT_LABELS = [
    'Apple__black_rot', 'Apple__healthy', 'Apple__rust', 'Apple__scab',
    'Cassava__bacterial_blight', 'Cassava__brown_streak_disease',
    'Cassava__green_mottle', 'Cassava__healthy', 'Cassava__mosaic_disease',
    'Cherry__healthy', 'Cherry__powdery_mildew', 'Chili__healthy', 'Chili__leaf curl',
    'Chili__leaf spot', 'Chili__whitefly', 'Chili__yellowish',
    'Coffee__cercospora_leaf_spot', 'Coffee__healthy', 'Coffee__red_spider_mite',
    'Coffee__rust', 'Corn__common_rust', 'Corn__gray_leaf_spot', 'Corn__healthy',
    'Corn__northern_leaf_blight', 'Cucumber__diseased', 'Cucumber__healthy',
    'Gauva__diseased', 'Gauva__healthy', 'Grape__black_measles', 'Grape__black_rot',
    'Grape__healthy', 'Grape__leaf_blight_(isariopsis_leaf_spot)', 'Jamun__diseased',
    'Jamun__healthy', 'Lemon__diseased', 'Lemon__healthy', 'Mango__diseased',
    'Mango__healthy', 'Peach__bacterial_spot', 'Peach__healthy',
    'Pepper_bell__bacterial_spot', 'Pepper_bell__healthy', 'Pomegranate__diseased',
    'Pomegranate__healthy', 'Potato__early_blight', 'Potato__healthy',
    'Potato__late_blight', 'Rice__brown_spot', 'Rice__healthy', 'Rice__hispa',
    'Rice__leaf_blast', 'Rice__neck_blast', 'Soybean__bacterial_blight',
    'Soybean__caterpillar', 'Soybean__diabrotica_speciosa', 'Soybean__downy_mildew',
    'Soybean__healthy', 'Soybean__mosaic_virus', 'Soybean__powdery_mildew',
    'Soybean__rust', 'Soybean__southern_blight', 'Strawberry___leaf_scorch',
    'Strawberry__healthy', 'Sugarcane__bacterial_blight', 'Sugarcane__healthy',
    'Sugarcane__red_rot', 'Sugarcane__red_stripe', 'Sugarcane__rust',
    'Tea__algal_leaf', 'Tea__anthracnose', 'Tea__bird_eye_spot', 'Tea__brown_blight',
    'Tea__healthy', 'Tea__red_leaf_spot', 'Tomato__bacterial_spot',
    'Tomato__early_blight', 'Tomato__healthy', 'Tomato__late_blight',
    'Tomato__leaf_mold', 'Tomato__mosaic_virus', 'Tomato__septoria_leaf_spot',
    'Tomato__spider_mites_(two_spotted_spider_mite)', 'Tomato__target_spot',
    'Tomato__yellow_leaf_curl_virus', 'Wheat__brown_rust', 'Wheat__healthy',
    'Wheat__septoria', 'Wheat__yellow_rust'
  ];

  export default function ResultsScreen({ route }) {
    const { imageUri, tutorialStep = 0, scanMode = 'soil' } = route.params || {};
    const isLoggedIn = !!auth.currentUser;
    const navigation = useNavigation();

    const [isTfReady, setIsTfReady] = useState(false);
    const [model, setModel] = useState<tf.LayersModel | null>(null); // Fixed type
    const [prediction, setPrediction] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    // 🧭 Android back button handler
    useFocusEffect(
      useCallback(() => {
        const onBackPress = () => {
          navigation.navigate(isLoggedIn ? 'LoggedInHome' : 'Home');
          return true;
        };
        const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
        return () => backHandler.remove();
      }, [isLoggedIn])
    );

    // ✅ Initialize TensorFlow backend and model
    useEffect(() => {
      const initTfAndModel = async () => {
        try {
          await tf.ready();
          // Use CPU backend for better compatibility
          await tf.setBackend('cpu');
          console.log('✅ TensorFlow backend ready');

          const loadedModel = await loadModel(scanMode as 'soil' | 'plant');
          setModel(loadedModel);
          setIsTfReady(true);
        } catch (err) {
          console.error('Model load error:', err);
          Alert.alert('Error', 'Failed to load model. Please restart the app.');
        }
      };

      initTfAndModel();
    }, [scanMode]);

    // ✅ Preprocess image using tfjs-react-native
    const preprocessImage = async (uri: string): Promise<tf.Tensor4D> => {
      try {
        // Get image dimensions based on model type
        const targetSize = scanMode === 'soil' ? [180, 180] : [128, 128];
        
        // Convert URI to tensor and preprocess
        const response = await fetch(uri);
        const blob = await response.blob();
        
        // Create image element and load blob
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            try {
              // Convert to tensor and preprocess
              const imageTensor = tf.browser.fromPixels(img)
                .resizeNearestNeighbor(targetSize as [number, number])
                .toFloat()
                .div(255.0)
                .expandDims(0);
              resolve(imageTensor);
            } catch (error) {
              reject(error);
            }
          };
          img.onerror = reject;
          img.src = URL.createObjectURL(blob);
        });
      } catch (err) {
        console.error('Image preprocessing error:', err);
        throw err;
      }
    };

    // ✅ Run prediction
    useEffect(() => {
      const runPrediction = async () => {
        if (!isTfReady || !model || !imageUri) return;

        try {
          setLoading(true);
          const tensor = await preprocessImage(imageUri);
          const output = model.predict(tensor) as tf.Tensor;
          const data = await output.data();

          const labels = scanMode === 'soil' ? SOIL_LABELS : PLANT_LABELS;
          const maxIdx = Array.from(data).indexOf(Math.max(...Array.from(data)));
          const label = labels[maxIdx] || 'Unknown';

          console.log('📊 Prediction:', label, 'Confidence:', Math.max(...Array.from(data)));
          setPrediction(label);

          // Clean up tensors to prevent memory leaks
          tensor.dispose();
          output.dispose();
        } catch (err) {
          console.error('❌ Prediction error:', err);
          Alert.alert('Error', 'Failed to analyze image. Please try again.');
        } finally {
          setLoading(false);
        }
      };
      
      runPrediction();
    }, [isTfReady, model, imageUri, scanMode]);

    const handleSaveOrSignIn = () => {
      if (isLoggedIn) {
        Alert.alert('Saved', 'Your analysis has been saved.', [
          {
            text: 'OK',
            onPress: () => navigation.navigate('Dashboard', { fromResults: true, imageUri }),
          },
        ]);
      } else {
        navigation.navigate('Login');
      }
    };

    return (
      <View style={{ flex: 1, backgroundColor: 'transparent' }}>
        <BackButton overrideDestination={isLoggedIn ? 'LoggedInHome' : 'Home'} />

        <View style={styles.container}>
          {imageUri && <Image source={{ uri: imageUri }} style={styles.capturedImage} />}

          <View style={styles.card}>
            <ScrollView
              style={styles.cardScroll}
              contentContainerStyle={styles.cardScrollContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.title}>SoilScope AI Analysis</Text>
              <Text style={styles.modeLabel}>
                Scan Type: {scanMode === 'plant' ? 'Plant' : 'Soil'}
              </Text>

              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#4CAF50" />
                  <Text style={styles.loadingText}>Analyzing image...</Text>
                </View>
              ) : (
                <>
                  <Text style={styles.item}>• Detected Condition: {prediction || 'N/A'}</Text>

                  {scanMode === 'soil' ? (
                    <>
                      <Text style={styles.item}>• Soil Category: {prediction}</Text>
                      <Text style={styles.item}>• Recommendation: Ideal crops vary by soil texture.</Text>
                    </>
                  ) : (
                    <>
                      <Text style={styles.item}>• Plant Status: {prediction}</Text>
                      <Text style={styles.item}>
                        • Suggested Action:{' '}
                        {prediction?.toLowerCase().includes('healthy')
                          ? 'Continue regular care.'
                          : 'Inspect for disease and apply organic treatment.'}
                      </Text>
                    </>
                  )}
                </>
              )}
            </ScrollView>
          </View>
        </View>

        <BlurView intensity={50} style={styles.floatingButton}>
          <TouchableOpacity onPress={handleSaveOrSignIn}>
            <Text style={styles.floatingButtonText}>
              {isLoggedIn ? 'SAVE TO MY PROGRESS' : 'SIGN IN TO SAVE'}
            </Text>
          </TouchableOpacity>
        </BlurView>

        {tutorialStep === 3 && (
          <OverlayStep
            step={3}
            description="View your AI analysis. To save it, sign in to your account."
            onNext={() => {}}
            onSkip={() => navigation.navigate('Home')}
            isLoggedIn={isLoggedIn}
          />
        )}
      </View>
    );
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      padding: metrics.padding,
      paddingTop: metrics.headerHeight + 20,
      backgroundColor: 'transparent',
    },
    capturedImage: {
      width: 200,
      height: 200,
      borderRadius: metrics.borderRadius,
      borderWidth: 3,
      borderColor: '#4CAF50',
      resizeMode: 'cover',
      marginBottom: 10,
    },
    card: {
      backgroundColor: '#FFEAD8',
      borderRadius: metrics.borderRadius,
      width: '100%',
      height: height * 0.45,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 6,
      elevation: 8,
      overflow: 'hidden',
    },
    cardScroll: {
      flex: 1,
      paddingHorizontal: metrics.padding,
      paddingTop: metrics.padding,
    },
    cardScrollContent: {
      paddingBottom: 20,
    },
    title: {
      fontSize: 18,
      fontWeight: '700',
      color: '#000',
      marginBottom: 8,
    },
    modeLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: '#4CAF50',
      marginBottom: 10,
    },
    item: {
      fontSize: 16,
      color: '#222',
      marginBottom: 6,
    },
    loadingContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 20,
    },
    loadingText: {
      marginTop: 10,
      fontSize: 16,
      color: '#666',
    },
    floatingButton: {
      position: 'absolute',
      bottom: 80,
      left: width / 2 - 100,
      width: 200,
      paddingVertical: 14,
      borderRadius: metrics.borderRadius,
      borderWidth: 2,
      borderColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 8,
      overflow: 'hidden',
      backgroundColor: '#27aa2cff',
    },
    floatingButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: '#fff',
    },
  });