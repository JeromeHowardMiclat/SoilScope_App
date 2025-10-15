export type RootStackParamList = {
  Home: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  CameraCapture: {
    isLoggedIn?: boolean;
    tutorialStep?: number;
    scanMode?: 'plant' | 'soil'; // ✅ added
  };
  ResultsScreen: {
    imageUri?: string;
    isLoggedIn?: boolean;
    tutorialStep?: number;
    scanMode?: 'plant' | 'soil'; // ✅ added
  };
  LoggedInHome: undefined;
  Dashboard: undefined;
  ProfileEdit: undefined;
};
