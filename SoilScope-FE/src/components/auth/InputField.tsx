import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

interface Props {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'email-address';
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  editable?: boolean;
  showClear?: boolean;
  onClear?: () => void;
}

export default function InputField({
  label,
  value,
  onChangeText,
  placeholder = '',
  keyboardType = 'default',
  secureTextEntry = false,
  autoCapitalize = 'none',
  editable = true,
  showClear = true,
  onClear,
}: Props) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isPasswordField = secureTextEntry;

  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          keyboardType={keyboardType}
          secureTextEntry={isPasswordField && !isPasswordVisible}
          autoCapitalize={autoCapitalize}
          editable={editable}
        />

        {showClear && value.length > 0 && !isPasswordField && (
          <TouchableOpacity onPress={onClear || (() => onChangeText(''))}>
            <MaterialIcons name="close" size={20} color="#888" />
          </TouchableOpacity>
        )}

        {isPasswordField && value.length > 0 && (
          <TouchableOpacity onPress={() => setIsPasswordVisible(v => !v)}>
            <MaterialIcons
              name={isPasswordVisible ? 'visibility' : 'visibility-off'}
              size={22}
              color="#888"
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fieldContainer: { marginBottom: 15 },
  inputLabel: { fontSize: 16, marginBottom: 2, color: '#000000ff', fontWeight: '500' },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    backgroundColor: '#f9f9f9',
  },
  input: {
    height: 44,
    fontSize: 16,
  },
});
