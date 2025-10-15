import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { BlurView } from 'expo-blur';
import Step1 from './steps/Step1';
import Step2 from './steps/Step2';
import Step2_5 from './steps/Step2_5';
import Step3 from './steps/Step3';
import StepFallback from './steps/StepFallback';

export default function OverlayStep({
  step,
  description,
  onNext,
  onSkip,
  position = 'bottom',
  isLoggedIn = false, // ✅ added
}) {
  return (
    <View style={StyleSheet.absoluteFill}>
      <BlurView intensity={50} tint="light" style={StyleSheet.absoluteFill} />

      {step === 1 && <Step1 onNext={onNext} onSkip={onSkip} />}
      {step === 2 && <Step2 onNext={onNext} onSkip={onSkip} />}
      {step === 2.5 && <Step2_5 onNext={onNext} onSkip={onSkip} />}
      {step === 3 && <Step3 onNext={onNext} isLoggedIn={isLoggedIn} />}
      {![1, 2, 2.5, 3].includes(step) && (
        <StepFallback
          step={step}
          description={<Text>{description}</Text>} // ✅ wrapped in <Text>
          onNext={onNext}
          onSkip={onSkip}
          position={position}
        />
      )}
    </View>
  );
}
