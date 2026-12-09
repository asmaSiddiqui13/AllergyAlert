import React, { useState } from "react";
import { View, TextInput, TouchableOpacity, Text, Alert, StyleSheet } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootStackParamList";
import API from "../services/api";

type ResetPasswordProps = NativeStackScreenProps<RootStackParamList, "ResetPassword">;

export default function ResetPassword({ navigation }: ResetPasswordProps) {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const validatePassword = (password: string) => {
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
  return regex.test(password);
};


  const handleResetPassword = async () => {
  if (!email || !newPassword || !confirmPassword) {
    Alert.alert("Error", "Please enter all fields");
    return;
  }

  if (newPassword !== confirmPassword) {
    Alert.alert("Error", "Passwords do not match");
    return;
  }

  if (!validatePassword(newPassword)) {
    Alert.alert(
      "Error",
      "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character."
    );
    return;
  }

  try {
    setLoading(true);
    const response = await API.post("/auth/reset-password", {
      email: email,
      new_password: newPassword,
    });

    console.log("Reset password response:", response.data);

    Alert.alert("Success", "Password reset successful", [
      {
        text: "OK",
        onPress: () => {
          navigation.replace("Home",{ userId: "temp-user" });
        },
      },
    ]);
  } catch (error: any) {
    console.error("Reset password error:", error);
    const message = error.response?.data?.error || "Failed to reset password. Try again.";
    Alert.alert("Error", message);
  } finally {
    setLoading(false);
  }
};



  return (
    <View style={styles.container}>
      <Text style={styles.label}>Email</Text>
      <TextInput
        placeholder="Enter email"
        placeholderTextColor="#c4c4c4"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      {/* New Password */}
      <Text style={styles.label}>New Password</Text>
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Enter new password"
          placeholderTextColor="#c4c4c4"
          style={styles.input}
          secureTextEntry={!showNewPassword}
          value={newPassword}
          onChangeText={setNewPassword}
          autoCapitalize="none"
          textContentType="password"
          selectionColor="#000"
        />
        <TouchableOpacity
          style={styles.eyeIconInside}
          onPress={() => setShowNewPassword(!showNewPassword)}
        >
          <Ionicons
            name={showNewPassword ? "eye-off" : "eye"}
            size={24}
            color="#7e22ce"
          />
        </TouchableOpacity>
      </View>

      {/* Confirm Password */}
      <Text style={styles.label}>Confirm Password</Text>
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Confirm new password"
          placeholderTextColor="#c4c4c4"
          style={styles.input}
          secureTextEntry={!showConfirmPassword}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          autoCapitalize="none"
          textContentType="password"
          selectionColor="#000"
        />
        <TouchableOpacity
          style={styles.eyeIconInside}
          onPress={() => setShowConfirmPassword(!showConfirmPassword)}
        >
          <Ionicons
            name={showConfirmPassword ? "eye-off" : "eye"}
            size={24}
            color="#7e22ce"
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.button, loading && { opacity: 0.6 }]}
        onPress={handleResetPassword}
        disabled={loading}
      >
        <Text style={styles.buttonText}>{loading ? "Resetting..." : "Reset Password"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#ffe6f0" },
  label: { fontSize: 16, fontWeight: "600", color: "#7e22ce", marginBottom: 8 },
  inputContainer: { position: "relative", marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    padding: 16,
    paddingRight: 50,
    backgroundColor: "#fff",
    fontSize: 16,
    color: "#000",
  },
  eyeIconInside: {
    position: "absolute",
    right: 15,
    top: "50%",
    transform: [{ translateY: -12 }],
    padding: 5,
  },
  button: { backgroundColor: "#a855f7", paddingVertical: 16, borderRadius: 12, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 18 },
});