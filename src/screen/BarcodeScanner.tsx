import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  Platform,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import LinearGradient from "react-native-linear-gradient";
import { Camera, useCameraDevices, useCodeScanner } from "react-native-vision-camera";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/RootStackParamList";
import API from "../services/api";
import TextRecognition from "@react-native-ml-kit/text-recognition";

type ScanRouteProp = RouteProp<RootStackParamList, "BarcodeScanner">;
type UserProfile = { id: string; name: string };

const HEADER_HEIGHT = 120;
const FOOTER_HEIGHT = 240;
const CAMERA_BOTTOM_GAP = 40;

const BarcodeScannerScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<ScanRouteProp>();
  const cameraRef = useRef<Camera>(null);

  const [scanType, setScanType] = useState<"barcode" | "ingredient">("barcode");
  const [loading, setLoading] = useState(false);
  const [permissionChecked, setPermissionChecked] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [detectedBarcode, setDetectedBarcode] = useState<string | null>(null);

  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const devices = useCameraDevices();
  const device = devices.find(d => d.position === "back");
  const isBarcodeMode = scanType === "barcode";
  const cleanOCRText = (text: string) => {
  return text
    .replace(/\n/g, " ")
    .replace(/ingredients?:/i, "")
    .replace(/\s+/g, " ")
    .trim();
};
    type MatchedAllergen = {
  name: string;
  severity?: string;
  context?: string;
  confidence?: number;
  source?: string;
};


  // Load profiles + camera permission
  useEffect(() => {
  (async () => {
    try {
      const res = await API.get(`/profile/list/${route.params.userId}`);
      setProfiles(res.data.profiles || []);
    } catch {
      Alert.alert("Error", "Failed to load profiles");
    }
      const permission = await Camera.requestCameraPermission();
      setHasPermission(permission === "granted");
      setPermissionChecked(true);
    })();
  }, []);

  // Barcode scanner hook
  const codeScanner = useCodeScanner({
    codeTypes: ["ean-13", "ean-8", "upc-a", "upc-e", "code-128", "code-39"],
    onCodeScanned: codes => {
      if (!codes.length || !isScanning || loading) return;
      const barcode = codes[0].value as string;
      setDetectedBarcode(barcode);
      handleRealScan(barcode);
      setIsScanning(false);
    },
  });

  const extractTextFromImage = async (imagePath: string) => {
    try {
      const uri = Platform.OS === "android" ? `file://${imagePath}` : imagePath;
      const result = await TextRecognition.recognize(uri);
      return result.text;
    } catch {
      return "";
    }
  };

  const handleScanPress = () => {
    if (!selectedProfile) {
      Alert.alert("Select Profile", "Please select a profile before scanning.");
      return;
    }
    isBarcodeMode ? setIsScanning(true) : handleIngredientScan();
  };

  const handleRealScan = async (barcode: string) => {
  if (!selectedProfile) {
    Alert.alert("Select Profile", "Please select a profile before scanning.");
    return;
  }

  try {
    setLoading(true);
    setIsScanning(false);

    // 1️⃣ Fetch product info by barcode
    const barcodeRes = await API.get(`/scan/barcode/${barcode}`);
    if (!barcodeRes.data.success) {
      Alert.alert("Not Found", "Product not in database");
      return;
    }

    const { product_name, ingredients_text } = barcodeRes.data;

    console.log("Product name:", product_name);
    console.log("Ingredient preview:", ingredients_text?.substring(0, 100));

    // 2️⃣ Send ingredients + user ID to analyze endpoint
    const analyzeRes = await API.post("/scan/analyze", {
      profile_id: selectedProfile.id,
      product_name: product_name || "Unknown",
      ingredients_text: ingredients_text || "",
      scan_type: "barcode",
    });

    // 3️⃣ Destructure response
    const {
      risk_level = "SAFE",
      matched_allergens = [],
      safe_alternatives = {},
      cross_allergens_detected = 0,
    } = analyzeRes.data;

    // 4️⃣ Prepare allergen text
    const allergenNames = matched_allergens.map((a: any) => a.name).join(", ");

    // 5️⃣ Prepare safe alternative text
    const altText =
      risk_level !== "SAFE" && Object.keys(safe_alternatives).length > 0
        ? Object.entries(safe_alternatives as Record<string, string[]>)
            .map(
              ([allergen, alts]) =>
                `• ${allergen.toUpperCase()} → ${alts.slice(0, 3).join(", ")}`
            )
            .join("\n")
        : "";

    // 6️⃣ Show Alert
    Alert.alert(
      risk_level === "SAFE" ? "✅ Safe!" : "⚠️ Risk Detected!",
      `${product_name}\nRisk: ${risk_level}` +
        (allergenNames ? `\n\nAllergens: ${allergenNames}` : "") +
        (cross_allergens_detected > 0
          ? `\n🔗 ${cross_allergens_detected} cross-allergen(s)`
          : "") +
        (altText ? `\n\n💡 Safe Alternatives:\n${altText}` : ""),
      [{ text: "OK" }]
    );
  } catch (error: any) {
    console.error("Error", error.response?.data || error.message);
    Alert.alert("Error", error.response?.data?.message || "Scan failed");
  } finally {
    setLoading(false);
    setDetectedBarcode(null);
    setIsScanning(false);
  }
};

  const handleIngredientScan = async () => {
  if (!cameraRef.current) {
    Alert.alert("Camera Error", "Camera not ready");
    return;
  }

  try {
    setLoading(true);
    setIsScanning(true);

    const photo = await cameraRef.current.takePhoto({ flash: "off" });

    const rawText = await extractTextFromImage(photo.path);
    const ingredientsText = cleanOCRText(rawText);

    if (!ingredientsText || ingredientsText.length < 5) {
      Alert.alert(
        "No Text Found",
        "Could not read ingredients clearly. Try again with better lighting."
      );
      return;
    }

    const response = await API.post("/scan/analyze", {
      profile_id: selectedProfile!.id,
      product_name: "Manual Ingredient Scan",
      ingredients_text: ingredientsText,
      scan_type: "ingredient",
    });

    const { 
      risk_level = "SAFE", 
      matched_allergens = [], 
      safe_alternatives = {}, 
      cross_allergens_detected = 0 
    } = response.data;

    const allergenNames = matched_allergens.map((a: MatchedAllergen) => a.name).join(", ");
    const altText =
      risk_level !== "SAFE" && Object.keys(safe_alternatives).length > 0
        ? Object.entries(safe_alternatives as Record<string, string[]>)
            .map(([allergen, alts]) => `• ${allergen.toUpperCase()} → ${alts.slice(0, 3).join(", ")}`)
            .join("\n")
        : "";

    Alert.alert(
      risk_level === "SAFE" ? "Safe!" : "Risk Detected!",
      `Manual Ingredient Scan\nRisk: ${risk_level}` +
      (allergenNames ? `\n\nAllergens: ${allergenNames}` : "") +
      (cross_allergens_detected > 0 ? `\n🔗 ${cross_allergens_detected} cross-allergen(s)` : "") +
      (altText ? `\n\n💡 Safe Alternatives:\n${altText}` : "")
    );
    
  } catch (error: any) {
    console.error(error);
    Alert.alert(
      "Scan Failed",
      error.response?.data?.message || "Ingredient scan failed."
    );
  } finally {
    setLoading(false);
    setIsScanning(false);
  }
};


  return (
    <LinearGradient colors={["#ffe6f0", "#ffe6f0"]} style={styles.container}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={28} color="#7e22ce" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isBarcodeMode ? "Barcode Scanner" : "Ingredient Scanner"}
        </Text>
        <View style={{ width: 28 }} />
      </View>

      {/* CAMERA */}
      <View style={styles.cameraContainer}>
        {device && (
      <Camera
    ref={cameraRef}
    style={StyleSheet.absoluteFill}
    device={device}  // ✅ now guaranteed to be non-null
    isActive={hasPermission}
    photo
    codeScanner={isBarcodeMode ? codeScanner : undefined}
  />
)}
        {detectedBarcode && (
          <View style={styles.barcodeOverlay}>
            <Text style={styles.barcodeText}>{detectedBarcode}</Text>
          </View>
        )}
      </View>

      {/* FOOTER */}
      <View style={styles.bottomOverlay}>
        {/* Profile Dropdown */}
        <View style={styles.profileDropdownWrapper}>
          <TouchableOpacity
            style={styles.profileDropdown}
            onPress={() => setProfileDropdownOpen(p => !p)}
          >
            <Text style={styles.profileText} numberOfLines={1}>
              {selectedProfile ? selectedProfile.name : "Select Profile"}
            </Text>
            <MaterialIcons name="arrow-drop-down" size={26} color="#7e22ce" />
          </TouchableOpacity>

          {profileDropdownOpen && (
            <View style={styles.profileDropdownList}>
              <ScrollView style={{ maxHeight: 180 }}>
                {profiles.map(profile => (
                  <TouchableOpacity
                    key={profile.id}
                    style={styles.profileOption}
                    onPress={() => {
                      setSelectedProfile(profile);
                      setProfileDropdownOpen(false);
                    }}
                  >
                    <Text style={styles.profileOptionText}>{profile.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>

        {/* TAP TO SCAN BUTTON */}
        <TouchableOpacity
          style={[styles.scanButton, !selectedProfile && { opacity: 0.6 }]}
          onPress={handleScanPress}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <MaterialIcons
                name={isBarcodeMode ? "qr-code-scanner" : "camera-alt"}
                size={28}
                color="#fff"
              />
              <Text style={styles.scanText}>
                {isBarcodeMode ? "Tap to Scan" : "Capture Ingredients"}
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* TOGGLE OPTIONS */}
        <View style={styles.toggleContainer}>
          {["barcode", "ingredient"].map(type => (
            <TouchableOpacity
              key={type}
              style={[styles.toggleButton, scanType === type && styles.activeButton]}
              onPress={() => setScanType(type as "barcode" | "ingredient")}
            >
              <Text style={styles.toggleText}>
                {type === "barcode" ? "Barcode" : "Ingredients"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "900",
    color: "#7e22ce",
    flex: 1,
    textAlign: "center",
  },
  backBtn: { width: 28 },
  cameraContainer: {
    position: "absolute",
    top: HEADER_HEIGHT,
    bottom: FOOTER_HEIGHT + CAMERA_BOTTOM_GAP,
    left: 20,
    right: 20,
    borderRadius: 28,
    overflow: "hidden",
    backgroundColor: "#000",
    borderWidth: 2,
    borderColor: "#7e22ce",
  },
  barcodeOverlay: {
    position: "absolute",
    top: "20%",
    left: "10%",
    right: "10%",
    backgroundColor: "rgba(30,144,255,0.85)",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  barcodeText: { color: "#fff", fontWeight: "800" },
  bottomOverlay: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    paddingTop: 20,
    paddingBottom: 24,
    alignItems: "center",
    backgroundColor: "rgba(249,214,227,0.95)",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  profileDropdownWrapper: { width: "85%", marginBottom: 16, zIndex: 50 },
  profileDropdown: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  profileText: { fontWeight: "700", fontSize: 16, color: "#7e22ce", flex: 1 },
  profileDropdownList: { marginTop: 6, backgroundColor: "#fff", borderRadius: 18, elevation: 6 },
  profileOption: { padding: 16, borderBottomWidth: 1, borderBottomColor: "#EDE9FE" },
  profileOptionText: { fontWeight: "600", color: "#6b21a8" },
  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#a855f7",
    paddingVertical: 18,
    paddingHorizontal: 38,
    borderRadius: 36,
    marginBottom: 16,
  },
  scanText: { color: "#fff", fontWeight: "800", marginLeft: 12, fontSize: 16 },
  toggleContainer: {
    flexDirection: "row",
    width: "80%",
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 28,
    padding: 6,
  },
  toggleButton: { flex: 1, paddingVertical: 12, borderRadius: 22, alignItems: "center" },
  activeButton: { backgroundColor: "#ec4899" },
  toggleText: { color: "#fff", fontWeight: "700" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
});

export default BarcodeScannerScreen;