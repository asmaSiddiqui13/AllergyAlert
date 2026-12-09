import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
} from "react-native";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import {
  useNavigation,
  useRoute,
  RouteProp,
  useFocusEffect,
} from "@react-navigation/native";
import API from "../services/api";
import AppHeader from "../Components/AppHeader";
import { RootStackParamList } from "../navigation/RootStackParamList";
import Ionicons from "react-native-vector-icons/Ionicons";
type RouteProps = RouteProp<RootStackParamList, "EmergencyContacts">;

type Contact = {
  name: string;
  relation: string;
  phone: string;
  
};




const EmergencyContacts: React.FC = () => {
  const navigation = useNavigation();
  const { userId } = useRoute<RouteProps>().params;

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [relation, setRelation] = useState("");

  useFocusEffect(
    useCallback(() => {
      loadContacts();
    }, [])
  );

  const loadContacts = async () => {
    try {
      const res = await API.get(`/user/${userId}`);
      setContacts(res.data.user?.emergency_contacts || []);
    } catch (err) {
      console.log("Failed to load contacts", err);
    }
  };

  const saveContacts = async (updated: Contact[]) => {
    try {
      await API.put(`/user/update/${userId}`, {
        emergency_contacts: updated,
      });
      setContacts(updated);
    } catch (err) {
      Alert.alert("Error", "Failed to save contacts");
    }
  };

  const addContact = async () => {
    if (!name || !phone || !relation) {
      Alert.alert("Error", "All fields required");
      return;
    }

    const updated = [...contacts, { name, phone, relation }];
    await saveContacts(updated);

    setName("");
    setPhone("");
    setRelation("");
  };



  const removeContact = async (index: number) => {
    const updated = contacts.filter((_, i) => i !== index);
    await saveContacts(updated);
  };

  return (
      <View style={styles.container}>
        {/* Header */}
        <AppHeader title="Emergency Contact" />

      {/* Add Contact Card */}
      <View style={styles.card}>
        <TextInput
          placeholder="Name"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
          value={name}
          onChangeText={setName}
        />

        <TextInput
          placeholder="Phone Number"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />

        <TextInput
          placeholder="Relation (e.g. Father, Friend)"
          placeholderTextColor="#9CA3AF"
          style={styles.input}
          value={relation}
          onChangeText={setRelation}
        />

        <TouchableOpacity style={styles.addBtn} onPress={addContact}>
          <Text style={styles.addText}>Add Contact</Text>
        </TouchableOpacity>
      </View>

      {/* Contacts List */}
      <FlatList
        data={contacts}
        keyExtractor={(_, i) => i.toString()}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No emergency contacts added yet.
          </Text>
        }
        renderItem={({ item, index }) => (
          <View style={styles.contactRow}>
            <Text style={styles.contactText}>
              {item.name} ({item.relation})
            </Text>
            <TouchableOpacity onPress={() => removeContact(index)}>
              <MaterialIcons name="delete" size={22} color="#dc2626" />
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
};

export default EmergencyContacts;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 20,
    backgroundColor: "#ffe6f0", 
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#7e22ce",
    marginVertical: 20,
  },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    color: "#4c1d95",
  },
  addBtn: {
    backgroundColor: "#7e22ce",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 5,
  },
  addText: {
    color: "#fff",
    fontWeight: "700",
  },
  contactRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
  },
  contactText: {
    fontWeight: "600",
    color: "#15032f",
  },
  emptyText: {
    textAlign: "center",
    color: "#6b7280",
    marginTop: 20,
  },
  backBtn: {
  width: 28, 
},
  headerRow: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  width: "100%",
  paddingTop: 50,
  paddingHorizontal: 0,
  marginBottom: 20,
},
headerTitle: {
  fontSize: 34,
  fontWeight: "900",
  color: "#7e22ce",
  textAlign: "center",
  flex: 1,
  flexShrink: 1,  
  includeFontPadding: false, 
  textShadowColor: "#d1d5db",
  textShadowOffset: { width: 1, height: 1 },
  textShadowRadius: 3,
},

});