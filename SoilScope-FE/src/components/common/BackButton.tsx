import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

interface Props {
  onPress?: () => void;
  overrideDestination?: string;
}

export default function BackButton({ onPress, overrideDestination }: Props) {
  const navigation = useNavigation();
  const route = useRoute();

  const handleBack = () => {
    if (onPress) {
      onPress();
    } else if (overrideDestination) {
      navigation.navigate(overrideDestination);
    } else if (route.name === 'Dashboard' && route.params?.fromResults && route.params?.imageUri) {
      navigation.navigate('ResultsScreen', {
        imageUri: route.params.imageUri,
        isLoggedIn: true,
        tutorialStep: null,
      });
    } else {
      navigation.goBack();
    }
  };

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity style={styles.backIcon} onPress={handleBack}>
        <MaterialIcons name="arrow-back" size={43} color="#4CAF50" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: 50,
    left: 20,
    backgroundColor: 'transparent',
    padding: 8,
    zIndex: 1,
  },
  backIcon: {
    padding: 8,
  },
});
