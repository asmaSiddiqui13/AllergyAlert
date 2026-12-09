import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";
import AppHeader from "../Components/AppHeader";
export default function AboutScreen() {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      
      

      <ScrollView contentContainerStyle={styles.content}>
        <AppHeader title="About" />
        <Text style={styles.paragraph}>
          Allergy Alert helps users stay safe by scanning ingredients,
          detecting allergens, and providing emergency assistance when needed.
        </Text>

        <Text style={styles.sectionTitle}>Key Features</Text>
        <Text style={styles.listItem}>• Scan ingredients & barcodes</Text>
        <Text style={styles.listItem}>• Emergency SOS alerts</Text>
        <Text style={styles.listItem}>• View allergy scan history</Text>
        <Text style={styles.listItem}>• Save medical details</Text>
        <Text style={styles.listItem}>• Add emergency contact</Text>

        <Text style={styles.sectionTitle}>Our Mission</Text>
        <Text style={styles.paragraph}>
          Our mission is to keep individuals with allergies safe by providing fast,
          accurate product scanning and reliable emergency tools.
        </Text>

        <Text style={styles.version}>App Version: 1.0.0</Text>

        <Text style={styles.footer}>
          © {new Date().getFullYear()} Allergy Alert. All rights reserved.
        </Text>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 20,
    backgroundColor: "#ffe6f0", 
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 45,
    paddingHorizontal: 15,
    paddingBottom: 12,
  },

  backButton: {
    paddingRight: 10,
  },

  headerTitle:  
  {
    fontSize: 22,
    fontWeight: "700",
    color: "#7e22ce",
    flex: 1,
    textAlign: "center",
    marginRight: 35, 
  },

  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0c0c0cff",
    marginTop: 25,
    marginBottom: 10,
  },

  paragraph: {
    fontSize: 16,
    color: "#000000ff",
    lineHeight: 22,
    marginBottom: 10,
  },

  listItem: {
    fontSize: 16,
    color: "#000000ff",
    marginLeft: 10,
    marginBottom: 5,
  },

  version: {
    fontSize: 14,
    color: "#6b21a8",
    textAlign: "center",
    marginTop: 25,
  },

  footer: {
    fontSize: 13,
    color: "#6b21a8",
    textAlign: "center",
    marginTop: 20,
  },
});