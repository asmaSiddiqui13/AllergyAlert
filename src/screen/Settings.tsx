import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import Ionicons from "react-native-vector-icons/Ionicons";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootStackParamList";

type SettingsNavProp = NativeStackNavigationProp<
  RootStackParamList,
  "Settings"
>;

const Settings = () => {
  const navigation = useNavigation<SettingsNavProp>();

  const menuItems = [
    {
      title: "Profile Setup",
      icon: <MaterialIcons name="person-outline" size={22} color="#8b5cf6" />,
      screen: "ProfileSetup",
    },
    {
      title: "User Info",
      icon: (
        <Ionicons
          name="information-circle-outline"
          size={22}
          color="#8b5cf6"
        />
      ),
      screen: "UserInfo",
    },
    {
      title: "Account",
      icon: <MaterialIcons name="account-circle" size={22} color="#8b5cf6" />,
      screen: "Account",
    },
    {
      title: "About",
      icon: <FontAwesome5 name="info-circle" size={20} color="#8b5cf6" />,
      screen: "About",
    },
  ];

  return (
    <LinearGradient colors={["#f9e6ff", "#f5d4ff"]} style={styles.container}>

      {/* Back Button */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#7e22ce" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.listItem}
            onPress={() => navigation.navigate(item.screen as never)}
          >
            <View style={styles.iconWrapper}>{item.icon}</View>

            <Text style={styles.listText}>{item.title}</Text>

            <Ionicons name="chevron-forward" size={20} color="#a855f7" />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  backButton: {
    padding: 5,
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#7e22ce",
    marginLeft: 10,
  },

  list: {
    marginTop: 10,
  },

  listItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginBottom: 14,
    borderRadius: 16,
    elevation: 4,
    shadowColor: "#8b5cf6",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
  },

  iconWrapper: {
    width: 34,
    alignItems: "center",
  },

  listText: {
    flex: 1,
    marginLeft: 18,
    fontSize: 17,
    fontWeight: "600",
    color: "#5b21b6",
  },
});

export default Settings;