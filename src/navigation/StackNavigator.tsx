import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { RootStackParamList } from './RootStackParamList';

import SplashScreen from '../screen/SplashScreen';
import LoginScreen from '../screen/LoginScreen';
import RegisterScreen from '../screen/RegisterScreen';

import HomeScreen from '../screen/HomeScreen';
import BarcodeScanner from '../screen/BarcodeScanner';
import History from '../screen/History';
import SOS from '../screen/SOS';

import ProfileSetup from '../screen/ProfileSetup';
import UserInfo from '../screen/UserInfo';
import Account from '../screen/Account';
import About from '../screen/About';
import EmergencyContacts from '../screen/EmergencyContact';
import SOSDetails from '../screen/SOSDetails';  
import SOSHistory from "../screen/SOSHistory";
import ResetPassword from '../screen/ResetPassword';
import HelpSupportScreen from '../screen/HelpSupportScreen';



const Stack = createNativeStackNavigator<RootStackParamList>();

export default function StackNavigator({ initialRoute }: { initialRoute: keyof RootStackParamList }) {
  return (
  <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      {/* AUTH SCREENS */}
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />

      {/* MAIN APP SCREENS */}
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="BarcodeScanner" component={BarcodeScanner} />
      <Stack.Screen name="History" component={History} />
      <Stack.Screen name="SOS" component={SOS} />
      <Stack.Screen name="SOSDetails" component={SOSDetails} />
      <Stack.Screen name="SOSHistory" component={SOSHistory} />
      {/* ACCOUNT RELATED */}
      <Stack.Screen name="ProfileSetup" component={ProfileSetup} />
      <Stack.Screen name="UserInfo" component={UserInfo} />
      <Stack.Screen name="Account" component={Account} />
      <Stack.Screen name="About" component={About} />
      <Stack.Screen name="EmergencyContacts" component={EmergencyContacts} />
      <Stack.Screen name="ResetPassword" component={ResetPassword} />
      <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
    </Stack.Navigator>
  );
}