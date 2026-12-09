import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

const AppHeader = ({ title }: { title: string }) => {
  const navigation = useNavigation();

  return (
    <SafeAreaView edges={["top"]} style={styles.safe}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={28} color="#7e22ce" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{title}</Text>

        <View style={styles.backBtn} />
      </View>
    </SafeAreaView>
  );
};

export default AppHeader;

const styles = StyleSheet.create({
  safe: {
    backgroundColor: "#ffe6f0",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 0,
    paddingVertical: 12,
  },
  backBtn: {
    width: 28,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 34,
    fontWeight: "900",
    color: "#7e22ce",
    textShadowColor: "#d1d5db",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
});