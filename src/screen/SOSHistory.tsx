import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Ionicons from "react-native-vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../services/api";

type Log = {
  type: "sent" | "received";
  sender_name?: string;
  allergens?: string[];
  contacts_notified?: number;
  location?: { lat: number; lng: number };
  timestamp: string;
};

const SOSHistory: React.FC<any> = ({ navigation }) => {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const userId = await AsyncStorage.getItem("userId");
      if (!userId) return;

      const res = await API.get(`/sos/history/${userId}`);
      setLogs(res.data || []);
    } catch (err) {
      console.log("Failed to load SOS history", err);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: Log }) => {
    const mapUrl =
      item.location &&
      `https://www.google.com/maps?q=${item.location.lat},${item.location.lng}`;

    return (
      <View style={styles.card}>
        {/* HEADER */}
        <Text style={styles.cardTitle}>
          {item.type === "sent"
            ? "🟥 SOS Sent"
            : `🟦 SOS Received from ${item.sender_name || "Unknown"}`}
        </Text>

        {/* ALLERGENS */}
        <Text style={styles.text}>
          Allergens:{" "}
          {item.allergens && item.allergens.length > 0
            ? item.allergens.join(", ")
            : "Not specified"}
        </Text>

        {/* CONTACT COUNT (ONLY FOR SENT) */}
        {item.type === "sent" && (
          <Text style={styles.text}>
            Contacts Notified: {item.contacts_notified ?? 0}
          </Text>
        )}

        {/* MAP LINK */}
        {mapUrl && (
          <TouchableOpacity onPress={() => Linking.openURL(mapUrl)}>
            <Text style={styles.mapLink}>📍 Open location in Google Maps</Text>
          </TouchableOpacity>
        )}

        {/* TIME */}
        <Text style={styles.time}>
          {new Date(item.timestamp).toLocaleString()}
        </Text>
      </View>
    );
  };

  return (
    <LinearGradient colors={["#ffe6f0", "#ffd6eb"]} style={styles.container}>
      {/* BACK */}
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={26} color="#7e22ce" />
      </TouchableOpacity>

      <Text style={styles.title}>SOS History</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#7e22ce" />
      ) : logs.length === 0 ? (
        <Text style={styles.empty}>No SOS history available</Text>
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(_, i) => i.toString()}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      )}
    </LinearGradient>
  );
};

export default SOSHistory;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#7e22ce",
    textAlign: "center",
    marginVertical: 10,
  },

  card: {
    backgroundColor: "#ffd8e8",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },

  cardTitle: {
    fontWeight: "700",
    color: "#6B21A8",
    marginBottom: 6,
  },

  text: {
    fontSize: 14,
    color: "#4a044e",
    marginBottom: 4,
  },

  mapLink: {
    marginTop: 6,
    color: "#7e22ce",
    fontWeight: "600",
  },

  time: {
    marginTop: 6,
    fontSize: 12,
    color: "#555",
  },

  empty: {
    textAlign: "center",
    marginTop: 40,
    color: "#6b21a8",
  },
});
