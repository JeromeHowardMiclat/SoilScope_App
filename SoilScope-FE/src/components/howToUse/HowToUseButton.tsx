import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

interface Props {
  onPress: (isLoggedIn?: boolean) => void;
  isLoggedIn?: boolean;
  large?: boolean;
}

export default function HowToUseButton({ onPress, isLoggedIn = false, large = false }: Props) {
  return (
    <TouchableOpacity
      style={[styles.button, large && styles.large]}
      onPress={() => onPress(isLoggedIn)}
    >
      <Text style={[styles.text, large && styles.largeText]}>How to use?</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#4CAF50',
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 24,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 10,
  },
  text: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 20,
  },
  large: {
    marginBottom: 30,
  },
  largeText: {
    fontSize: 28,
  },
});
