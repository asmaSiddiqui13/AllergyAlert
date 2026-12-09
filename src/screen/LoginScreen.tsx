import React, { useState } from "react";
import { View, TextInput, TouchableOpacity, Text, Alert, StyleSheet } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootStackParamList";
import API from "../services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";


type LoginScreenProps = NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false); // 🔥 NEW

  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!value) {
      setEmailError("Email is required");
      return false;
    } else if (!emailRegex.test(value)) {
      setEmailError("Enter a valid email");
      return false;
    }
    setEmailError("");
    return true;
  };

  const validatePassword = (value: string) => {
    if (!value) {
      setPasswordError("Password is required");
      return false;
    }
    setPasswordError("");
    return true;
  };

  const handleLogin = async () => {
    const emailValid = validateEmail(email);
    const passwordValid = validatePassword(password);

    if (!emailValid || !passwordValid) return;

    try {
      setLoading(true);

      const response = await API.post("/auth/login", {
        email,
        password,
      });

      const userId = response.data.userId || "temp-user";

      await AsyncStorage.setItem("userId", userId);
      navigation.replace("Home", { userId });
     

   } catch (error: any) {
  const message = error.response?.data?.error || "Check email/password";
  Alert.alert("Login Failed", message);
}
finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Email Input */}
      <Text style={styles.label}>Email *</Text>
      <TextInput
        placeholder="Enter Email"
        placeholderTextColor="#9CA3AF" 
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          validateEmail(text);
        }}
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      {emailError && <Text style={styles.error}>{emailError}</Text>}

      {/* Password Input */}
      <Text style={styles.label}>Password *</Text>
      <View style={styles.passwordContainer}>
  <TextInput
    placeholder="Enter Password"
    placeholderTextColor="#9CA3AF"
    value={password}
    onChangeText={(text) => {
      setPassword(text);
      validatePassword(text);
    }}
    style={styles.passwordInput}
    secureTextEntry={!showPassword}
    textContentType="password"
  />
  <TouchableOpacity
    style={styles.eyeIconInside}
    onPress={() => setShowPassword(!showPassword)}
  >
    <Ionicons
      name={showPassword ? "eye-off" : "eye"}
      size={24}
      color="#7e22ce"
    />
  </TouchableOpacity>
</View>


      {passwordError && <Text style={styles.error}>{passwordError}</Text>}

      {/* Login Button */}
      <TouchableOpacity
        style={[styles.loginButton, loading && styles.disabledButton]}
        onPress={handleLogin}
        disabled={loading}
      >
        <Text style={styles.loginButtonText}>
          {loading ? "Logging in..." : "Login"}
        </Text>
      </TouchableOpacity>

      {/* Register Link */}
      <TouchableOpacity
        style={styles.registerLink}
        onPress={() => navigation.navigate("Register")}
      >
        <Text style={styles.registerText}>Don't have an account? Register</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#ffe6f0",
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#7e22ce",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#000000",
    backgroundColor: "#fff",
    marginBottom: 8,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom:8, 
  },
  passwordInput: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    padding: 16,
    paddingRight: 50,        
    fontSize: 16,
    color: "#000000",
    backgroundColor: "#fff",
    width:"100%",

  },
  eyeIconInside: {             
    position: "absolute",
    right: 15,
    top: "50%",
    transform: [{ translateY: -12 }],  
    padding: 5,
  },
  error: {
    color: "#ef4444",
    fontSize: 14,
    marginBottom: 16,
  },
  loginButton: {
    backgroundColor: "#a855f7",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },
  disabledButton: {
    backgroundColor: "#9ca3af",
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  registerLink: {
    marginTop: 20,
  },
  registerText: {
    color: "#7e22ce",
    fontSize: 16,
    textAlign: "center",
    fontWeight: "600",
  },
});