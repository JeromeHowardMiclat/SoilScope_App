import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Logo from '../../../assets/images/Logo';
import { useNavigation } from '@react-navigation/native';

interface Props {
  destination?: 'Login' | 'Dashboard';
  isLoggedIn?: boolean;
}

export default function LogoHeader({ destination = 'Dashboard', isLoggedIn = true }: Props) {
  const navigation = useNavigation();

  return (
    <View style={styles.header}>
      <Logo style={styles.logo} />
      <TouchableOpacity
        style={styles.userButton}
        onPress={() => navigation.navigate(destination)}
        accessibilityLabel={`Go to ${destination} screen`}
        accessibilityRole="button"
      >
        <MaterialIcons
          name={isLoggedIn ? 'dashboard' : 'account-circle'}
          size={48}
          color="#FFEAD8"
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
  },
  logo: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
    tintColor: '#4CAF50',
  },
  userButton: {
    backgroundColor: '#4CAF50',
    width: 65,
    height: 65,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
});
