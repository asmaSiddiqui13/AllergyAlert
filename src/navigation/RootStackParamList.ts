export type RootStackParamList = {
  Splash: undefined; 
  Login: undefined;
  Register: undefined;
  Home: { userId: string };
  ResetPassword: undefined;
  Account: { userId: string };
  UserInfo: { userId: string };
  ProfileSetup: { userId: string };
  History: { userId: string };
  SOS: { userId: string };
  SOSDetails: { 
    lat: string; 
    lng: string;
    mapUrl: string 
  };
  Settings:undefined;
  SOSHistory: { userId: string };
  EmergencyContacts: { userId: string };
  BarcodeScanner: { userId: string };
  About: undefined;
  HelpSupport: undefined;
};
