import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import AppHeader from "../Components/AppHeader";

export default function HelpSupportScreen() {
  const openEmail = () => {
    Linking.openURL("mailto:allergyallert@gmail.com");
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <AppHeader title="Help & Support" />

        <Text style={styles.paragraph}>
          We’re here to help you with any questions, concerns, or feedback related
          to the Allergy Alert app.
        </Text>

        <Text style={styles.sectionTitle}>Contact Us</Text>

        <Text style={styles.paragraph}>
          If you need assistance, report an issue, or have suggestions, please
          reach out to us via email. Our support team will get back to you as soon
          as possible.
        </Text>

        <TouchableOpacity style={styles.emailBox} onPress={openEmail}>
          <Ionicons name="mail-outline" size={22} color="#7e22ce" />
          <Text style={styles.emailText}>allergyallert@gmail.com</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Support Hours</Text>
        <Text style={styles.paragraph}>
          Monday – Friday{"\n"}
          9:00 AM – 6:00 PM (IST)
        </Text>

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

  emailBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginTop: 10,
  },

  emailText: {
    fontSize: 16,
    color: "#7e22ce",
    marginLeft: 10,
    fontWeight: "600",
  },

  footer: {
    fontSize: 13,
    color: "#6b21a8",
    textAlign: "center",
    marginTop: 30,
  },
});