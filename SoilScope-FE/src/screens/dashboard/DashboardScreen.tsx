import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Dimensions,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { auth } from '../../config/firebase';
import Journal from '../../components/dashboard/Journal';
import AnalysisItem from '../../components/dashboard/AnalysisItem';

const { width, height } = Dimensions.get('window');
const TOTAL_DAYS = 28;

const DashboardScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [lockedDays, setLockedDays] = useState<number[]>([]);
  const [currentDay, setCurrentDay] = useState(0);
  const [lastReset, setLastReset] = useState<number | null>(null);
  const [username, setUsername] = useState('');

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (currentUser?.displayName) {
      setUsername(currentUser.displayName);
    }
  }, []);

  useEffect(() => {
    const now = Date.now();
    if (!lastReset) {
      setLastReset(now);
      return;
    }
    const hoursSinceReset = (now - lastReset) / (1000 * 60 * 60);
    if (hoursSinceReset >= 24) {
      advanceDay();
    }
  }, [lastReset]);

  useEffect(() => {
    if (!lockedDays.includes(currentDay)) {
      const updated = [...lockedDays, currentDay];
      setLockedDays(updated);

      if (currentDay === TOTAL_DAYS - 1) {
        setLockedDays([]);
        setCurrentDay(0);
        setLastReset(Date.now());
      }
    }
  }, [currentDay]);

  const advanceDay = () => {
    setCurrentDay(prev => (prev + 1) % TOTAL_DAYS);
    setLastReset(Date.now());
  };

  const isDayCompleted = (day: number) => lockedDays.includes(day);

  const handleLogout = () => {
    Alert.alert('Confirm Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        onPress: async () => {
          try {
            await auth.signOut();
            navigation.reset({
              index: 0,
              routes: [{ name: 'Home' }],
            });
          } catch (err) {
            console.error('Logout failed:', err);
          }
        },
      },
    ]);
  };

  const handleEditUserInfo = () => {
    navigation.navigate('ProfileEdit');
  };

  const handleGoBack = () => {
    if (route.params?.fromResults && route.params?.imageUri) {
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
    <View style={styles.container}>
      {/* Header Row */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack} style={styles.iconButton}>
          <MaterialIcons name="arrow-back" size={36} color="#4CAF50" />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleLogout} style={styles.iconButton}>
          <MaterialIcons name="logout" size={36} color="#4CAF50" />
        </TouchableOpacity>
      </View>

      {/* Main Card */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.mainCard}>
          {/* Username Row */}
          <View style={styles.userInfo}>
            <Text style={styles.username}>{username || 'User'}</Text>
            <TouchableOpacity onPress={handleEditUserInfo}>
              <MaterialIcons name="edit" size={28} color="#4CAF50" />
            </TouchableOpacity>
          </View>

          {/* Dashboard Section */}
          <View style={styles.dashboardCard}>
            <View style={styles.dashboardHeader}>
              <Text style={styles.sectionTitle}>Dashboard</Text>
            </View>

            <ScrollView style={styles.analysisScroll}>
              {[5, 4, 3, 2, 1].map(id => (
                <AnalysisItem
                  key={id}
                  label={`Analysis ${id}`}
                  onPress={() => console.log(`Analysis ${id} pressed`)}
                />
              ))}
            </ScrollView>
          </View>

          {/* Journal Section */}
          <Journal
            currentDay={currentDay}
            completedDays={lockedDays}
            onPressDay={() => navigation.navigate('CameraCapture', { isLoggedIn: true })}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default DashboardScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'transparent', // ✅ already correct
  },
  header: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    zIndex: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: 80,
    alignItems: 'center',
  },
  mainCard: {
    backgroundColor: 'rgba(255, 234, 216, 0.9)', // ✅ softened for background bleed
    borderRadius: 20,
    padding: 15,
    width: '90%',
    elevation: 8,
    marginTop: 100,
  },
  userInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  username: {
    fontSize: 22,
    fontWeight: '800',
    color: '#333',
  },
  dashboardCard: {
    backgroundColor: '#AA9B8D',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    width: '100%',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  dashboardHeader: {
    backgroundColor: '#D9C4B2',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 12,
    width: '100%',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  analysisScroll: {
    maxHeight: 180,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
});
