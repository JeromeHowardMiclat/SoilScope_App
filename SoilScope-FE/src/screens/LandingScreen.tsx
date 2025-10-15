import React, { useState } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import OverlayStep from '../components/howToUse/OverlayStep';
import CameraActionButton from '../components/common/CameraActionButton';
import HowToUseButton from '../components/howToUse/HowToUseButton';
import LogoHeader from '../components/common/LogoHeader';

export default function LandingScreen({ navigation }) {
  const [tutorialStep, setTutorialStep] = useState<number | null>(null);

  const handleStartTutorial = () => setTutorialStep(1);
  const handleNextStep = () => {
    setTutorialStep(null);
    navigation.navigate('CameraCapture', { tutorialStep: 2, isLoggedIn: false });
  };
  const handleSkipTutorial = () => setTutorialStep(null);

  return (
    <View style={styles.container}>
      <View>
        <LogoHeader destination="Login" isLoggedIn={false} />
      </View>

      <View style={styles.contentCard}>
        <Text style={styles.title}>
          <Text style={styles.brand}>Soil</Text>
          <Text style={styles.brandAccent}>Scope</Text>
        </Text>

        <Text style={styles.subtitle}>
          Know your soil.{"\n"}
          Detect plant issues.{"\n"}
          Grow smarter - powered by AI.
        </Text>

        <HowToUseButton onPress={handleStartTutorial} large />

        <View style={styles.featuresContainer}>
          <View style={styles.featureItem}>
            <MaterialIcons name="photo-camera" size={28} color="#4CAF50" style={styles.icon} />
            <Text style={styles.featureText}>Instant Analysis</Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialIcons name="insights" size={28} color="#4CAF50" style={styles.icon} />
            <Text style={styles.featureText}>AI Diagnostics</Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialIcons name="history" size={28} color="#4CAF50" style={styles.icon} />
            <Text style={styles.featureText}>Track Progress</Text>
          </View>
        </View>
      </View>

      <CameraActionButton isLoggedIn={false} />

      {tutorialStep === 1 && (
        <OverlayStep
          step={1}
          description="Tap this button to start analyzing your soil using your camera."
          onNext={handleNextStep}
          onSkip={handleSkipTutorial}
        />
      )}
    </View>
  );
}

import { MaterialIcons } from '@expo/vector-icons';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  userButton: {
    backgroundColor: '#43C559',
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
  contentCard: {
    backgroundColor: '#FFEAD8',
    borderRadius: 20,
    padding: 25,
    width: '85%',
    marginTop: 30,
    alignItems: 'center',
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
  },
  brand: { color: '#4D3113' },
  brandAccent: { color: '#62CF74' },
  subtitle: {
    fontSize: 18,
    color: '#555555',
    textAlign: 'center',
    marginBottom: 15,
    lineHeight: 26,
    fontWeight: '500',
  },
  featuresContainer: {
    width: '100%',
    marginTop: -10,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
    paddingHorizontal: 15,
  },
  icon: {
    width: 32,
    textAlign: 'center',
  },
  featureText: {
    fontSize: 16,
    color: '#333333',
    marginLeft: 18,
    fontWeight: '600',
  },
});
