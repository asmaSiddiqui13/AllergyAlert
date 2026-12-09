import React, { useState, useEffect, useRef } from "react";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  FlatList,
  Modal,
} from "react-native";
import { useRoute, RouteProp, useNavigation } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/RootStackParamList";
import API from "../services/api";
import AppHeader from "../Components/AppHeader";
import ModalSelector from "react-native-modal-selector"; 

type ProfileSetupRouteProp = RouteProp<RootStackParamList, "ProfileSetup">;

type Allergen = {
  name: string;
  severity?: string;      // undefined for cross until user selects
  source: "primary" | "cross";
  locked?: boolean;       // becomes true once severity is selected
  parent?: string;        // original allergen that caused it
};

type UserProfile = {
  id: string;
  name: string;
  allergens: Allergen[];
};

const ALLERGENS = [
  "Peanuts", "Tree nuts", "Milk", "Eggs", "Wheat", "Soy",
  "Fish", "Shellfish", "Gluten", "Sesame", "Mustard", "Latex"
];

const SEVERITY_DATA = [
  { label: "Mild", key: "Mild" },
  { label: "Moderate", key: "Moderate" },
  { label: "Severe", key: "Severe" }
];

const ProfileSetup: React.FC = () => {
  const route = useRoute<ProfileSetupRouteProp>();
  const navigation = useNavigation();
  const { userId } = route.params;
  
  const nameInputRef = useRef<TextInput>(null);
  const allergenInputRef = useRef<TextInput>(null);

  // Form states
  const [name, setName] = useState("");
  const [typedAllergen, setTypedAllergen] = useState("");
  const [selectedAllergens, setSelectedAllergens] = useState<Allergen[]>([]);
  const [loading, setLoading] = useState(false);

  // Modal states
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [tempEditProfile, setTempEditProfile] = useState<UserProfile | null>(null);

  // Profiles
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [crossModalVisible, setCrossModalVisible] = useState(false);
  const [pendingCrossAllergens, setPendingCrossAllergens] = useState<string[]>([]);
  const [currentProfileId, setCurrentProfileId] = useState<string | null>(null);
  
  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    try {
      const response = await API.get(`/profile/list/${userId}`);
      setProfiles(response.data.profiles || []);
    } catch (error) {
      console.log("No profiles yet");
    }
  };

  const suggestions = ALLERGENS.filter(
    a =>
      a.toLowerCase().includes(typedAllergen.toLowerCase()) &&
      !selectedAllergens.some(s => s.name === a)
  );

  const addAllergen = (name: string) => {
    if (selectedAllergens.some(a => a.name === name)) return;

    setSelectedAllergens(prev => [
      ...prev,
      {
        name,
        severity: "Mild",
        source: "primary",
        locked: true
      }
    ]);

    setTypedAllergen("");
  };

  const updateSeverity = (index: number, severity: string) => {
    setSelectedAllergens(prev => {
      const copy = [...prev];
      copy[index] = {
        ...copy[index],
        severity,
        locked: true,
        source: "primary"
      };
      return copy;
    });
  };

  const onSeverityChange = (index: number, selected: { label: string; key: string }) => {
    updateSeverity(index, selected.key);
  };

  const removeAllergen = (name: string) => {
    setSelectedAllergens(prev => {
      const removed = prev.find(a => a.name === name);
      if (!removed) return prev;

      // Remove children only if not locked
      return prev.filter(a =>
        a.name !== name &&
        !(a.parent === name && !a.locked)
      );
    });
  };

  const resetForm = () => {
    setName("");
    setTypedAllergen("");
    setSelectedAllergens([]);
  };

  const finalizeProfileSave = async () => {
    if (currentProfileId && selectedAllergens.some(a => a.source === "cross")) {
      try {
        await API.put(`/profile/update-multiple/${currentProfileId}/${userId}`, {
          name,
          allergens: selectedAllergens
        });
        await loadProfiles();
      } catch (error) {
        Alert.alert("Error", "Failed to save cross-allergens");
        return;
      }
    }

    setCrossModalVisible(false);
    setPendingCrossAllergens([]);
    setCurrentProfileId(null);
    resetForm();
    setTempEditProfile(null);
    setEditModalVisible(false);
    if (!(currentProfileId && selectedAllergens.some(a => a.source === "cross"))) {
      loadProfiles();
    }
  };

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Name is required");
      return;
    }

    try {
      setLoading(true);

      let profileId: string;

      if (tempEditProfile) {
        await API.put(
          `/profile/update-multiple/${tempEditProfile.id}/${userId}`,
          { name, allergens: selectedAllergens }
        );
        profileId = tempEditProfile.id;
      } else {
        const res = await API.post(`/profile/save-multiple/${userId}`, {
          name,
          allergens: selectedAllergens
        });
        profileId = res.data.profileId;
        setCurrentProfileId(profileId);
      }

      const primaries = selectedAllergens.filter(a => a.source === "primary");

      const crossSet = new Set<string>();

      for (const a of primaries) {
        const res = await API.get(`/profile/cross-allergens/${a.name}`);
        res.data.related?.forEach((r: string) => crossSet.add(r));
      }

      const filtered = [...crossSet].filter(
        r => !selectedAllergens.some(a => a.name === r)
      );

      if (filtered.length) {
        setPendingCrossAllergens(filtered);
        setCrossModalVisible(true);
      } else {
        finalizeProfileSave();
      }

    } catch (e) {
      Alert.alert("Error", "Save failed");
    } finally {
      setLoading(false);
    }
  };

  const addCrossAllergen = (name: string) => {
    setSelectedAllergens(prev => [
      ...prev,
      {
        name,
        source: "cross",
        severity: undefined,
        locked: false,
        parent: "auto"
      }
    ]);
  };

  const handleEditProfile = (profile: UserProfile) => {
    setTempEditProfile(profile);
    setCurrentProfileId(profile.id);
    setName(profile.name);
    setSelectedAllergens(profile.allergens.map(a => ({ ...a })));
    setTypedAllergen("");
    setEditModalVisible(true);
  };

  const handleDeleteProfile = async (profileId: string, profileName: string) => {
    Alert.alert(
      "Delete Profile",
      `Are you sure you want to delete "${profileName}"? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await API.delete(`/profile/delete/${profileId}/${userId}`);
              setProfiles(prev => prev.filter(p => p.id !== profileId));
              Alert.alert("Success", "Profile deleted successfully");
            } catch (error) {
              Alert.alert("Error", "Failed to delete profile");
            }
          }
        }
      ]
    );
  };

  const closeEditModal = () => {
    setEditModalVisible(false);
    setTempEditProfile(null);
    resetForm();
  };

  const renderSeveritySelector = (allergen: Allergen, index: number) => (
    <ModalSelector
      data={SEVERITY_DATA}
      initValue={allergen.severity ?? "Select severity"}
      onChange={(option) => onSeverityChange(index, option)}
      cancelText="Cancel"

      overlayStyle={styles.dropdownOverlay}
      selectStyle={styles.severityBtn}
      selectTextStyle={styles.severityText}

      optionContainerStyle={styles.dropdownContainer}
      optionStyle={styles.dropdownItem}
      optionTextStyle={styles.dropdownItemText}

      cancelStyle={styles.dropdownCancelBtn}
      cancelTextStyle={styles.dropdownCancelText}
    />
  );

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" nestedScrollEnabled={true}>
      <AppHeader title="Add New Profile" />

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Full Name </Text>
        <TextInput
          ref={nameInputRef}
          style={styles.input}
          placeholder="Enter your name"
          placeholderTextColor="#9CA3AF"
          value={name}
          onChangeText={setName}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Known Allergens</Text>
        
        <TextInput
          ref={allergenInputRef}
          style={styles.input}
          placeholder="Type allergen name"
          placeholderTextColor="#9CA3AF"
          value={typedAllergen}
          onChangeText={setTypedAllergen}
        />

        {typedAllergen.length > 0 && suggestions.length > 0 && (
          <View style={styles.suggestionsContainer}>
            {suggestions.map((allergen) => (
              <TouchableOpacity
                key={allergen}
                style={styles.suggestion}
                onPress={() => addAllergen(allergen)}
              >
                <Text style={styles.suggestionText}>{allergen}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {typedAllergen.length > 0 && 
         suggestions.length === 0 && 
         !selectedAllergens.some(a => a.name.toLowerCase() === typedAllergen.toLowerCase()) && (
          <TouchableOpacity 
            style={styles.customAddBtn}
            onPress={() => addAllergen(typedAllergen)}
          >
            <Text style={styles.customAddText}>+ Add "{typedAllergen}"</Text>
          </TouchableOpacity>
        )}

        <View style={styles.selectedAllergensContainer}>
          {selectedAllergens.map((allergen, index) => (
            <View key={`${allergen.name}-${index}`} style={styles.allergenRow}>
              <Text style={styles.allergenName}>{allergen.name}</Text>
              
              {renderSeveritySelector(allergen, index)}

              <TouchableOpacity 
                style={styles.removeBtn}
                onPress={() => removeAllergen(allergen.name)}
              >
                <Text style={styles.removeText}>×</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.saveBtn, (!name.trim() || loading) && styles.saveBtnDisabled]}
        onPress={handleSaveProfile}
        disabled={!name.trim() || loading}
      >
        <Text style={styles.saveBtnText}>
          {loading ? "Saving..." : "Add Profile"}
        </Text>
      </TouchableOpacity>

      {/* Profiles Section */}
      <View style={styles.profilesSection}>
        <Text style={styles.sectionHeader}>Your Profiles</Text>
        
        {profiles.length === 0 ? (
          <Text style={styles.noProfiles}>No profiles yet. Add one above!</Text>
        ) : (
          <FlatList
            data={profiles}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.profileCard}>
                <View style={styles.cardContent}>
                  <Text style={styles.profileName}>{item.name}</Text>
                  <Text style={styles.profileAllergens} numberOfLines={2}>
                    {item.allergens.map(a => a.severity ? `${a.name} (${a.severity})` : a.name).join(", ")}
                  </Text>
                </View>
                
                <View style={styles.actionButtons}>
                  <TouchableOpacity 
                    style={styles.editIconBtn}
                    onPress={() => handleEditProfile(item)}
                  >
                    <MaterialIcons name="edit" size={24} color="#7C3AED" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.deleteIconBtn}
                    onPress={() => handleDeleteProfile(item.id, item.name)}
                  >
                    <MaterialIcons name="delete" size={24} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
            scrollEnabled={false}
          />
        )}
      </View>

      {/* Edit Modal */}
      <Modal
        visible={editModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={closeEditModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity 
                style={styles.modalCloseBtn}
                onPress={closeEditModal}
              >
                <MaterialIcons name="close" size={24} color="#6B21A8" />
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.modalBody} 
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalBodyContent}
              nestedScrollEnabled={true}
            >
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Full Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter profile name"
                  placeholderTextColor="#9CA3AF"
                  value={name}
                  onChangeText={setName}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Known Allergens</Text>
                
                <TextInput
                  style={styles.input}
                  placeholder="Type allergen name"
                  placeholderTextColor="#9CA3AF"
                  value={typedAllergen}
                  onChangeText={setTypedAllergen}
                />

                {typedAllergen.length > 0 && suggestions.length > 0 && (
                  <View style={styles.suggestionsContainer}>
                    {suggestions.map((allergen) => (
                      <TouchableOpacity
                        key={allergen}
                        style={styles.suggestion}
                        onPress={() => addAllergen(allergen)}
                      >
                        <Text style={styles.suggestionText}>{allergen}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                {typedAllergen.length > 0 && 
                 suggestions.length === 0 && 
                 !selectedAllergens.some(a => a.name.toLowerCase() === typedAllergen.toLowerCase()) && (
                  <TouchableOpacity 
                    style={styles.customAddBtn}
                    onPress={() => addAllergen(typedAllergen)}
                  >
                    <Text style={styles.customAddText}>+ Add "{typedAllergen}"</Text>
                  </TouchableOpacity>
                )}

                <View style={styles.selectedAllergensContainer}>
                  {selectedAllergens.map((allergen, index) => (
                    <View key={`${allergen.name}-${index}`} style={styles.allergenRow}>
                      <Text style={styles.allergenName}>{allergen.name}</Text>
                      
                      {renderSeveritySelector(allergen, index)}

                      <TouchableOpacity 
                        style={styles.removeBtn}
                        onPress={() => removeAllergen(allergen.name)}
                      >
                        <Text style={styles.removeText}>×</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.cancelBtn}
                onPress={closeEditModal}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.saveBtn, (!name.trim() || loading) && styles.saveBtnDisabled]}
                onPress={handleSaveProfile}
                disabled={!name.trim() || loading}
              >
                <Text style={styles.saveBtnText}>
                  {loading ? "Saving..." : "Update Profile"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Cross Allergens Modal */}
      <Modal visible={crossModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Cross-Allergens</Text>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {pendingCrossAllergens.map(item => (
                <TouchableOpacity
                  key={item}
                  style={styles.suggestion}
                  onPress={() => addCrossAllergen(item)}
                >
                  <Text style={styles.suggestionText}>+ {item}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={finalizeProfileSave}
              >
                <Text style={styles.cancelBtnText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 100,
    backgroundColor: "#ffe6f0",
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#6B21A8",
  },
  input: {
    borderWidth: 1,
    borderColor: "#D0BDF4",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#fff",
    fontSize: 16,
    color: "#000000",  
  },
  suggestionsContainer: {
    marginTop: 8,
    maxHeight: 120,
  },
  suggestion: {
    backgroundColor: "#EDE9FE",
    padding: 12,
    borderRadius: 8,
    marginTop: 6,
  },
  suggestionText: {
    color: "#7C3AED",
    fontWeight: "500",
    textAlign:'center'
  },
  selectedAllergensContainer: {
    marginTop: 12,
  },
  allergenRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    elevation: 2,
    minHeight: 65,
    position:"relative",
  },
  allergenName: {
    flex: 2,
    fontWeight: "600",
    color: "#4C1D95",
  },
  severityBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#EDE9FE",
    borderRadius: 20,
    justifyContent: "center",
    flex: 1,
    marginRight: 12,
  },
  severityText: {
    color: "#5B21B6",
    fontWeight: "500",
  },
  dropdownItem: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F3E8FF",
  },
  dropdownItemText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#5B21B6",
  },
  dropdownCancelBtn: {
    marginTop: 10,
    marginHorizontal: 24,
    backgroundColor: "#FEE2E2",
    borderRadius: 14,
    paddingVertical: 14,
  },
  dropdownCancelText: {
    color: "#DC2626",
    fontWeight: "700",
    fontSize: 16,
    textAlign: "center",
  },
  removeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#FEE2E2",
    justifyContent: "center",
    alignItems: "center",
  },
  removeText: {
    color: "#DC2626",
    fontSize: 18,
    fontWeight: "bold",
  },
  customAddBtn: {
    backgroundColor: "#DBEAFE",
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#3B82F6",
  },
  customAddText: {
    color: "#1D4ED8",
    fontWeight: "600",
    textAlign: "center",
  },
  saveBtn: {
    backgroundColor: "#5B21B6",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 10,
    alignItems: "center",
    minHeight: 44,
  },
  saveBtnDisabled: {
    backgroundColor: "#D1D5DB",
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  cancelBtn: {
    backgroundColor: "#FEE2E2",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    minHeight:44,
    flex: 1,
  },
  cancelBtnText: {
    color: "#DC2626",
    fontWeight: "600",
  },
  profilesSection: {
    marginTop: 30,
  },
  sectionHeader: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 15,
    color: "#5b21b6",
  },
  noProfiles: {
    textAlign: "center",
    color: "#9CA3AF",
    fontSize: 16,
  },
  profileCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  cardContent: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#4C1D95",
    marginBottom: 4,
  },
  profileAllergens: {
    fontSize: 14,
    color: "#6e42b1",
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  editIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EDE9FE",
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
  },
  deleteIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FEE2E2",
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",  
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    width: 400,
    height:600,
    elevation: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.4,
    shadowRadius: 25,
    padding:10
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#EDE9FE",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#5b21b6",
    textAlign:'center',
    padding:10
  },
  modalCloseBtn: {
    padding: 8,
  },
  modalBody: {
    flex: 1,
    paddingHorizontal: 24,
  },
  modalBodyContent: {
    paddingVertical: 20,
    paddingBottom: 100,
  },
  modalFooter: {
    flexDirection: "row",
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#F3E8FF",
    backgroundColor: "#FAF5FF",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  dropdownOverlay: {
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  dropdownContainer: {
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingVertical: 8,
    marginHorizontal: 24,
    elevation: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
});

export default ProfileSetup;