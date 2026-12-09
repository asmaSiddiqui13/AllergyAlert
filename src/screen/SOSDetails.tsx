import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Linking } from "react-native";
import { RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/RootStackParamList";
import { useNavigation } from "@react-navigation/native";

type SOSDetailsRouteProp = RouteProp<
  RootStackParamList,
  "SOSDetails"
>;

type Props = {
  route: SOSDetailsRouteProp;
};

const SOSDetails: React.FC<Props> = ({ route }) => {
  const { lat, lng, mapUrl } = route.params;
  const navigation = useNavigation<any>();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🚨 Emergency Location</Text>

      
      <TouchableOpacity
        style={styles.button}
        onPress={() => Linking.openURL(mapUrl)}
      >
        <Text style={styles.buttonText}>📍 Open in Google Maps</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("Home")}
      >
        <Text style={styles.buttonText}>⬅ Back to Home</Text>
      </TouchableOpacity>

    </View>
  );
};

export default SOSDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffe6f0",
    padding: 20,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#7e22ce",
    marginBottom: 20,
    textAlign: "center",
  },
  text: {
    fontSize: 16,
    marginBottom: 10,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#7e22ce",
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    textAlign: "center",
  },
});
