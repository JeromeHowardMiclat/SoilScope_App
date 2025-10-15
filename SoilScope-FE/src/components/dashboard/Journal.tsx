import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

interface Props {
  currentDay: number;
  completedDays: number[];
  onPressDay?: (index: number) => void;
}

const TOTAL_DAYS = 28;

export default function Journal({ currentDay, completedDays, onPressDay }: Props) {
  const isDayCompleted = (index: number) => completedDays.includes(index);

  return (
    <View style={styles.journalCard}>
      <View style={styles.journalHeader}>
        <Text style={styles.sectionTitle}>Journal</Text>
        <TouchableOpacity onPress={() => onPressDay?.(currentDay)}>
          <MaterialIcons name="arrow-forward-ios" size={20} color="#4CAF50" />
        </TouchableOpacity>
      </View>

      <View style={styles.journalGrid}>
        {Array.from({ length: TOTAL_DAYS }, (_, i) => (
          <TouchableOpacity
            key={i}
            style={[
              styles.journalItem,
              isDayCompleted(i) && styles.journalItemCompleted,
              i === currentDay && !isDayCompleted(i) && styles.journalItemCurrent,
            ]}
            onPress={() => onPressDay?.(i)}
          >
            {isDayCompleted(i) ? (
              <MaterialIcons name="check" size={18} color="white" />
            ) : (
              <Text style={styles.journalText}>{i + 1}</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  journalCard: {
    backgroundColor: '#AA9B8D',
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    width: '100%',
    height: 210,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  journalHeader: {
    backgroundColor: '#D9C4B2',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333'
  },
  journalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center'
  },
  journalItem: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 50,
    backgroundColor: '#F5F5F5',
    marginVertical: 4,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  journalItemCompleted: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50'
  },
  journalItemCurrent: {
    backgroundColor: '#E8F5E9',
    borderColor: '#4CAF50',
    borderWidth: 2,
  },
  journalText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50'
  },
});
