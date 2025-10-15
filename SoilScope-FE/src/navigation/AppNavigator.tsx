import React from 'react';
import { createStackNavigator, TransitionPresets } from '@react-navigation/stack';
import { NavigationContainer, DefaultTheme, Theme } from '@react-navigation/native';
import { LayersModel } from '@tensorflow/tfjs';
import { ModelType } from '../utils/loadModel';

// Landing
import LandingScreen from '../screens/LandingScreen';

// Auth
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

// Analysis
import CameraCaptureScreen from '../screens/analysis/CameraCaptureScreen';
import ResultsScreen from '../screens/analysis/ResultsScreen';

// Dashboard
import LoggedInHomeScreen from '../screens/dashboard/LoggedInHomeScreen';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import ProfileEditScreen from '../screens/dashboard/ProfileEditScreen';

const Stack = createStackNavigator();

const TransparentTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'transparent',
  },
};

// ✅ Add props type
type AppNavigatorProps = {
  model: LayersModel | null;
  setSelectedModel: React.Dispatch<React.SetStateAction<ModelType>>;
};

// ✅ Accept props in function signature
export default function AppNavigator({ model, setSelectedModel }: AppNavigatorProps) {
  return (
    <NavigationContainer theme={TransparentTheme}>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: 'transparent' },
        }}
      >
        <Stack.Screen name="Home" component={LandingScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />

        <Stack.Screen
          name="CameraCapture"
          component={CameraCaptureScreen}
          // ✅ Example: pass props via initialParams if needed
          // initialParams={{ model, setSelectedModel }}
          options={{
            ...TransitionPresets.SlideFromRightIOS,
          }}
        />

        <Stack.Screen
          name="ResultsScreen"
          component={ResultsScreen}
          options={{
            animationEnabled: false,
          }}
        />

        <Stack.Screen name="LoggedInHome" component={LoggedInHomeScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="ProfileEdit" component={ProfileEditScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
