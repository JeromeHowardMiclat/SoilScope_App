import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

interface Props {
  label: string;
  onPress: () => void;
}

export default function AnalysisItem({ label, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.analysisItem} onPress={onPress} activeOpacity={0.8}>
      <MaterialIcons name="spa" size={24} color="#4CAF50" style={styles.iconLeft} />
      <Text style={styles.analysisText}>{label}</Text>
      <MaterialIcons name="visibility" size={20} color="#888" style={styles.iconRight} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  analysisItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    justifyContent: 'space-between',
  },
  iconLeft: {
    marginRight: 12,
  },
  iconRight: {
    marginLeft: 12,
  },
  analysisText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4D3113',
    flex: 1,
  },
});
