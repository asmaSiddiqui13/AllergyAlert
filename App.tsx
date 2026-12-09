import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { LogBox } from "react-native";
import StackNavigator from "./src/navigation/StackNavigator";
LogBox.ignoreAllLogs(true);

export default function App() {
  return (
    <NavigationContainer>
      <StackNavigator initialRoute="Splash" />
    </NavigationContainer>
    
  );
  LogBox.ignoreAllLogs(true);
}

