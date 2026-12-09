import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootStackParamList";
import AppHeader from "../Components/AppHeader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";



type AccountNavProp = NativeStackNavigationProp<
  RootStackParamList,
  "Account"
>;

type AccountRouteProp = RouteProp<
  RootStackParamList,
  "Account"
>;



const Account: React.FC = () => {
  const navigation = useNavigation<AccountNavProp>();
  const route = useRoute<AccountRouteProp>();

  /* ✅ SAFE PARAM HANDLING */
  if (!route.params?.userId) {
    return (
      <View style={styles.center}>
        <Text>User ID missing</Text>
      </View>
    );
  }
const handleLogout = () => {
  Alert.alert(
    "Logout",
    "Are you sure you want to logout?",
    [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await AsyncStorage.clear();
          setMenuVisible(false);
          navigation.reset({
            index: 0,
            routes: [{ name: "Login" }],
          });
        },
      },
    ]
  );
};

  const { userId } = route.params;

  const [menuVisible, setMenuVisible] = useState(false);

  const menuItems: {
    title: string;
    icon: React.ReactNode;
    screen: keyof RootStackParamList;
  }[] = [
    {
      title: "User Info",
      icon: <Ionicons name="person-outline" size={22} color="#8b5cf6" />,
      screen: "UserInfo",
    },
    {
      title: "Profile Setup",
      icon: <MaterialIcons name="settings" size={22} color="#8b5cf6" />,
      screen: "ProfileSetup",
    },
    {
      title: "About App",
      icon: <FontAwesome5 name="info-circle" size={20} color="#8b5cf6" />,
      screen: "About",
    },
    {
      title: "Emergency Contacts",
      icon: <FontAwesome5 name="emergency" size={20} color="#8b5cf6" />,
      screen: "EmergencyContacts",
    },
    { title: "SOS History", icon: <Ionicons name="warning-outline" size={24} color="#8b5cf6" />, screen: "SOSHistory" },
  ];

  return (
    <LinearGradient colors={["#ffe6f0", "#ffe6f0"]} style={styles.container}>
     <View style={styles.headerWrapper}>
  <AppHeader title="Account" />

  <TouchableOpacity
    style={styles.menuButton}
    onPress={() => setMenuVisible(true)}
  >
    <Ionicons name="ellipsis-vertical" size={26} color="#7e22ce" />
  </TouchableOpacity>
</View>

      

      {/* MENU LIST */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.listItem}
            onPress={() =>
              navigation.navigate(item.screen as any, { userId })
            }
          >
            <View style={styles.iconWrapper}>{item.icon}</View>
            <Text style={styles.listText}>{item.title}</Text>
            <Ionicons name="chevron-forward" size={20} color="#a855f7" />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* MENU MODAL */}
      <Modal visible={menuVisible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.menuBox}>
  <TouchableOpacity
  onPress={() => {
    setMenuVisible(false);
    navigation.navigate("HelpSupport");
  }}
>
  <Text style={styles.menuText}>Help & Support</Text>
</TouchableOpacity>


  <TouchableOpacity onPress={handleLogout}>
    <Text style={[styles.menuText, { color: "red" }]}>Logout</Text>
  </TouchableOpacity>
  
  <TouchableOpacity
  onPress={() => {
    setMenuVisible(false);
    navigation.navigate("ResetPassword");
  }}
>
  <Text style={styles.menuText}>Reset Password</Text>
</TouchableOpacity>
</View>
        </TouchableOpacity>
      </Modal>
    </LinearGradient>
  );
};



const styles = StyleSheet.create({container: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: 20,
    backgroundColor: "#ffe6f0",
  },
headerWrapper: {
  position: "relative",
},

menuButton: {
  position: "absolute",
  right: 10,
  top: 18, // tweak if needed
},

  listItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.9)",
    padding: 16,
    marginVertical: 8,
    borderRadius: 16,
  },

  iconWrapper: { width: 34, alignItems: "center" },

  listText: {
    flex: 1,
    marginLeft: 18,
    fontSize: 17,
    fontWeight: "600",
    color: "#5b21b6",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "flex-end",
    padding: 20,
  },

  menuBox: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
  },

  menuText: {
    fontSize: 16,
    fontWeight: "600",
    marginVertical: 8,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default Account;