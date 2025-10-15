import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Image, Text } from 'react-native';
import { auth } from '../../config/firebase';
import CheckBox from 'expo-checkbox';
import OverlayStep from '../../components/howToUse/OverlayStep';
import LogoHeader from '../../components/common/LogoHeader';
import CameraActionButton from '../../components/common/CameraActionButton';
import HowToUseButton from '../../components/howToUse/HowToUseButton';
import Journal from '../../components/dashboard/Journal';

export default function LoggedInHomeScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [completedDays, setCompletedDays] = useState<number[]>([]);
  const [taskState, setTaskState] = useState({ scanPlant: false, logSoil: false });
  const [currentDay, setCurrentDay] = useState(0);
  const [lastReset, setLastReset] = useState<number | null>(null);
  const [tutorialStep, setTutorialStep] = useState<number | null>(null);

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
    if (taskState.scanPlant && taskState.logSoil && !completedDays.includes(currentDay)) {
      const updated = [...completedDays, currentDay];
      setCompletedDays(updated);

      if (currentDay === 27) {
        setCompletedDays([]);
        setCurrentDay(0);
        setTaskState({ scanPlant: false, logSoil: false });
        setLastReset(Date.now());
      }
    }
  }, [taskState]);

  const toggleTask = (task: 'scanPlant' | 'logSoil') => {
    if (completedDays.includes(currentDay)) return;
    setTaskState(prev => ({ ...prev, [task]: !prev[task] }));
  };

  const advanceDay = () => {
    setCurrentDay(prev => (prev + 1) % 28);
    setTaskState({ scanPlant: false, logSoil: false });
    setLastReset(Date.now());
  };

  // ✅ Accept isLoggedIn from HowToUseButton
  const handleStartTutorial = (isLoggedIn = false) => {
    setTutorialStep(1);
  };

  const handleNextStep = () => {
    setTutorialStep(null);
    navigation.navigate('CameraCapture', { tutorialStep: 2, isLoggedIn: true }); // ✅ preserves login
  };

  const handleSkipTutorial = () => setTutorialStep(null);

  return (
    <View style={styles.container}>
      <LogoHeader />

      <View style={styles.contentCard}>
        <Text style={styles.title}>
          <Text style={styles.brand}>Soil</Text>
          <Text style={styles.brandAccent}>Scope</Text>
        </Text>

        <Text style={styles.subtitle}>
          {username ? `Welcome ${username}!` : 'Welcome!'}{"\n"}Track your soil scans and daily tasks.
        </Text>

        {/* ✅ Pass isLoggedIn to HowToUseButton */}
        <HowToUseButton onPress={handleStartTutorial} isLoggedIn={true} />

        <Journal
          currentDay={currentDay}
          completedDays={completedDays}
          onPressDay={() => navigation.navigate('Dashboard')}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daily Tasks</Text>
        </View>

        <View style={styles.taskItem}>
          <CheckBox
            value={taskState.scanPlant}
            onValueChange={() => toggleTask('scanPlant')}
            color={taskState.scanPlant ? '#4CAF50' : undefined}
          />
          <Text style={styles.taskText}>Scan a plant today</Text>
        </View>

        <View style={styles.taskItem}>
          <CheckBox
            value={taskState.logSoil}
            onValueChange={() => toggleTask('logSoil')}
            color={taskState.logSoil ? '#4CAF50' : undefined}
          />
          <Text style={styles.taskText}>Log soil condition</Text>
        </View>
      </View>

      <CameraActionButton />

      {tutorialStep === 1 && (
        <OverlayStep
          step={1}
          description="Tap the camera button to take a sample photo. This is just a demo — no real analysis yet."
          onNext={handleNextStep}
          onSkip={handleSkipTutorial}
          isLoggedIn={true} // ✅ passed to OverlayStep
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'transparent', // ✅ allows global background to show
  },
  contentCard: {
    backgroundColor: 'rgba(255, 234, 216, 0.9)', // ✅ softened for background bleed
    borderRadius: 20,
    padding: 25,
    width: '85%',
    marginTop: 5,
    alignItems: 'center',
    elevation: 8,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    marginBottom: 3,
    textAlign: 'center',
  },
  brand: { color: '#4D3113' },
  brandAccent: { color: '#62CF74' },
  subtitle: {
    fontSize: 15,
    color: '#555555',
    textAlign: 'center',
    marginBottom: 10,
    lineHeight: 26,
    fontWeight: '500',
  },
  sectionHeader: {
    marginTop: 12,
    marginBottom: 6,
    alignSelf: 'flex-start',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
    width: '100%',
  },
  taskText: {
    fontSize: 14,
    marginLeft: 10,
    color: '#333',
    fontWeight: '500',
  },
});
