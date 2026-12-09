import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Animated } from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import LinearGradient from "react-native-linear-gradient";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import Ionicons from "react-native-vector-icons/Ionicons";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootStackParamList";
import messaging from '@react-native-firebase/messaging';
import API from "../services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";

type HomeNavProp = NativeStackNavigationProp<RootStackParamList, "Home">;
type HomeRouteProp = RouteProp<RootStackParamList, "Home">;

const { width } = Dimensions.get("window");

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeNavProp>();
  const route = useRoute<HomeRouteProp>();
  const userId = route.params?.userId ?? null;

  useEffect(() => {
    if (!userId) {
      AsyncStorage.getItem("userId").then(id => {
        if (id) console.log("Recovered userId:", id);
      });
    }
  }, []);

  useEffect(() => {
    if (!userId) return;

    const initFCM = async () => {
      try {
        await messaging().requestPermission();
        const token = await messaging().getToken();
        console.log("FCM TOKEN:", token);
        await API.post("/user/save-fcm-token", { user_id: userId, fcm_token: token });
      } catch (err) {
        console.log("FCM error:", err);
      }
    };
    initFCM();
  }, [userId]);

  useEffect(() => {
    const unsubscribe = messaging().onNotificationOpenedApp(remoteMessage => {
      if (remoteMessage?.data?.type === "SOS") {
        navigation.navigate("SOSDetails", {
          lat: String(remoteMessage.data.lat),
          lng: String(remoteMessage.data.lng),
          mapUrl: String(remoteMessage.data.map_url),
        });
      }
    });
    messaging().getInitialNotification().then(remoteMessage => {
      if (remoteMessage?.data?.type === "SOS") {
        navigation.navigate("SOSDetails", {
          lat: String(remoteMessage.data.lat),
          lng: String(remoteMessage.data.lng),
          mapUrl: String(remoteMessage.data.map_url),
        });
      }
    });
    return unsubscribe;
  }, [navigation]);

  return (
    <LinearGradient colors={["#ffe6f0", "#ffd6eb"]} style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>Allergy Alert</Text>
      </View>

      {/* BIG SCAN BUTTON */}
      <PressableCircleButton
        size={width * 0.75}
        gradientColors={["#a855f7", "#ec4899"]}
        icon={<MaterialIcons name="camera-alt" size={48} color="#fff" />}
        text="Scan Ingredients"
        onPress={() => navigation.navigate("BarcodeScanner", { userId })}
      />

      {/* BOTTOM BUTTONS SLAB */}
      <View style={styles.bottomSlab}>
        <IconBtn
          label="History"
          icon={<FontAwesome5 name="history" size={22} color="#fff" />}
          onPress={() => navigation.navigate("History", { userId })}
        />
        <IconBtn
          label="SOS"
          icon={<Ionicons name="alert-circle" size={24} color="#fff" />}
          onPress={() => navigation.navigate("SOS", { userId })}
        />
        <IconBtn
          label="Account"
          icon={<MaterialIcons name="person-outline" size={24} color="#fff" />}
          onPress={() => navigation.navigate("Account", { userId })}
        />
      </View>

    </LinearGradient>
  );
};

const IconBtn = ({ label, icon, onPress }: any) => {
  const scale = useRef(new Animated.Value(1)).current;
  const onPressIn = () => Animated.spring(scale, { toValue: 0.9, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity onPressIn={onPressIn} onPressOut={onPressOut} onPress={onPress} style={styles.iconWrapper}>
        <LinearGradient colors={["#8b5cf6", "#6366f1"]} style={styles.iconButton}>
          {icon}
        </LinearGradient>
        <Text style={styles.iconLabel}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const PressableCircleButton = ({ size, gradientColors, icon, text, onPress }: any) => {
  const scale = useRef(new Animated.Value(1)).current;
  const onPressIn = () => Animated.spring(scale, { toValue: 0.95, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity onPressIn={onPressIn} onPressOut={onPressOut} onPress={onPress}>
        <LinearGradient colors={gradientColors} style={[styles.scanCircle, { width: size, height: size, borderRadius: size / 2 }]}>
          {icon}
          <Text style={styles.scanCircleText}>{text}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "space-between", alignItems: "center", paddingVertical: 60 },
  header: { alignItems: "center", marginBottom: 10 },
  title: { 
    fontSize: 42, 
    fontWeight: "900", 
    color: "#7e22ce", 
    textAlign: "center",
    letterSpacing: 1.2,
    textShadowColor: "#d1d5db",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  scanCircle: {
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#a855f7",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15
  },
  scanCircleText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 18,
    marginTop: 10,
    textAlign: "center"
  },
  bottomSlab: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    width: "90%",
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingVertical: 15,
    borderRadius: 20,
    marginBottom: 10,
  },
  iconWrapper: { alignItems: "center" },
  iconButton: { width: 60, height: 60, borderRadius: 30, justifyContent: "center", alignItems: "center", shadowColor: "#8b5cf6", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 10 },
  iconLabel: { marginTop: 8, fontSize: 14, fontWeight: "700", color: "#7e22ce" },
});

export default HomeScreen;