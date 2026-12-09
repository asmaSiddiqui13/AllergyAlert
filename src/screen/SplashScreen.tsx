import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootStackParamList";

type SplashProps = NativeStackScreenProps<
  RootStackParamList,
  "Splash"
>;

export default function SplashScreen({ navigation }: SplashProps) {
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 2500,
      useNativeDriver: true,
    }).start();

    const checkSession = async () => {
      const userId = await AsyncStorage.getItem("userId");

      setTimeout(() => {
        if (userId) {
          navigation.replace("Home", { userId });
        } else {
          navigation.replace("Login");
        }
      }, 3000);
    };

    checkSession();
  }, [fadeAnim, navigation]);

  return (
    <LinearGradient colors={["#ffe6f0", "#ffd6eb"]} style={styles.container}>
  <View style={styles.textWrapper}>
    <Animated.Text style={[styles.title, { opacity: fadeAnim }]}>
      AllergyAlert
    </Animated.Text>
  </View>
</LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
  fontSize: 48,
  fontWeight: "900",
  color: "#7e22ce",
  letterSpacing: 3,
  textTransform: "uppercase",
  textShadowColor: "rgba(126,34,206,0.35)",
  textShadowOffset: { width: 0, height: 4 },
  textShadowRadius: 12,
  textAlign:"center"
},
  textWrapper: {
  alignItems: "center",
},
subtitle: {
  marginTop: 12,
  fontSize: 16,
  fontWeight: "600",
  letterSpacing: 1.5,
  color: "#a855f7",
},
});