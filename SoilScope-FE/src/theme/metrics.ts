import { Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

const metrics = {
  screenWidth: width,
  screenHeight: height,
  padding: 24,
  margin: 20,
  borderRadius: 20,
  headerHeight: Platform.OS === 'ios' ? 90 : 70,
};

export default metrics;
