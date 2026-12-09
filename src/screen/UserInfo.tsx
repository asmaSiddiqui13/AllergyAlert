import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/RootStackParamList";
import API from "../services/api";
import AppHeader from "../Components/AppHeader";

type UserInfoRouteProp = RouteProp<
  RootStackParamList,
  "UserInfo"
>;

type UserData = {
  name: string;
  email: string;
  phone: string;
  gender: string;
  dob: string;
};



const UserInfo: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<UserInfoRouteProp>();


if (!route.params?.userId) {
  return (
    <View style={styles.center}>
      <Text>User ID missing</Text>
    </View>
  );
}

const { userId } = route.params;


  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await API.get(`/user/${userId}`);
        setUser(response.data.user);
      } catch (error) {
        console.error("Failed to fetch user", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId]);

  

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#7e22ce" />
        <Text>Loading user info...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text>Failed to load user data</Text>
      </View>
    );
  }

  return (
      <LinearGradient colors={["#ffe6f0", "#ffe6f0"]} style={styles.container}>
        <AppHeader title="User Info" />
    <InfoItem
          label="Full Name"
          value={user.name}
          icon={<Ionicons name="person-outline" size={26} color="#8b5cf6" />}
        />

        <InfoItem
          label="Email"
          value={user.email}
          icon={<MaterialIcons name="email" size={26} color="#8b5cf6" />}
        />

        <InfoItem
          label="Phone"
          value={user.phone || "Not provided"}
          icon={<Ionicons name="call-outline" size={26} color="#8b5cf6" />}
        />

        <InfoItem
          label="Gender"
          value={user.gender || "Not specified"}
          icon={<Ionicons name="person-outline" size={26} color="#8b5cf6" />}
        />

        <InfoItem
          label="Date of Birth"
          value={user.dob}
          icon={<MaterialIcons name="cake" size={26} color="#8b5cf6" />}
        />
    </LinearGradient>
  );
};


const InfoItem = ({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) => (
  <View style={styles.infoCard}>
    <View style={styles.iconWrapper}>{icon}</View>
    <View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  </View>
);


const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 20,
    backgroundColor: "#ffe6f0", 
  },
  header: {
    fontSize: 32,         
    fontWeight: "900",     
    color: "#7e22ce",      
    marginBottom: 0,
    textAlign: "center",
    textShadowColor: "#d1d5db",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  
  headerTitle: {
  fontSize: 34,
  fontWeight: "900",
  color: "#7e22ce",
  textAlign: "center",
  flex: 1,
  textShadowColor: "#d1d5db",
  textShadowOffset: { width: 1, height: 1 },
  textShadowRadius: 3,
},
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.95)",
    padding: 16,
    borderRadius: 14,
    marginBottom: 14,
    elevation: 6, 
    shadowColor: "#a855f7",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  iconWrapper: {
    width: 40,
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    color: "#7c3aed",
    fontWeight: "600",
  },
  value: {
    fontSize: 17,
    fontWeight: "700",
    color: "#4c1d95",
    marginTop: 2,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerRow: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  width: "100%",
  paddingTop: 50,
  paddingHorizontal: 20,
  marginBottom: 10,
},

backBtn: {
  width: 28, 
},
});


export default UserInfo;