import React, { useState, useEffect } from "react";
import { View, ScrollView, StyleSheet, Image, Pressable, TextInput, Alert, Platform, Modal } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage } from "@/lib/storage";
import type { Pet, Checkup, Prescription, Reminder, Conversation, PrescriptionAttachment, CheckupAttachment } from "@/types";

type TabType = "overview" | "history" | "prescriptions" | "reminders" | "conversations";

const mockConversations: Conversation[] = [
  {
    id: "conv_001",
    customerName: "",
    petName: "",
    status: "completed",
    category: "hot_lead",
    startTime: "2026-01-15 09:30 AM",
    duration: "5 min",
    messageCount: 6,
    tags: ["appointment_booked", "vaccination"],
    sentiment: "positive",
    lastMessage: "Thank you! See you on Thursday.",
    messages: [
      { role: "customer", content: "Hi, I need to book a vaccination appointment", timestamp: "09:30 AM" },
      { role: "ai", content: "Hello! I'd be happy to help you book a vaccination appointment. What type of vaccination does your pet need?", timestamp: "09:30 AM" },
      { role: "customer", content: "Annual rabies vaccine", timestamp: "09:31 AM" },
      { role: "ai", content: "Great! I have availability this Thursday at 2 PM or Friday at 10 AM. Which works better for you?", timestamp: "09:31 AM" },
      { role: "customer", content: "Thursday at 2 PM works perfectly", timestamp: "09:32 AM" },
      { role: "ai", content: "Perfect! I've booked the rabies vaccination on Thursday at 2:00 PM. You'll receive a confirmation email shortly.", timestamp: "09:32 AM" },
    ],
  },
  {
    id: "conv_002",
    customerName: "",
    petName: "",
    status: "completed",
    category: "warm_lead",
    startTime: "2026-01-10 02:15 PM",
    duration: "8 min",
    messageCount: 10,
    tags: ["inquiry", "health_concern"],
    sentiment: "neutral",
    lastMessage: "I'll monitor and bring him in if it continues.",
    messages: [
      { role: "customer", content: "My pet has been scratching a lot lately, should I be worried?", timestamp: "02:15 PM" },
      { role: "ai", content: "I understand your concern. Excessive scratching can have various causes including allergies, fleas, or skin conditions. How long has this been going on?", timestamp: "02:15 PM" },
      { role: "customer", content: "About a week now", timestamp: "02:16 PM" },
      { role: "ai", content: "I recommend bringing your pet in for an examination. In the meantime, check for any visible fleas or skin irritation. Would you like to schedule an appointment?", timestamp: "02:17 PM" },
      { role: "customer", content: "I'll monitor and bring him in if it continues.", timestamp: "02:20 PM" },
    ],
  },
  {
    id: "conv_003",
    customerName: "",
    petName: "",
    status: "completed",
    category: "hot_lead",
    startTime: "2026-01-05 11:00 AM",
    duration: "3 min",
    messageCount: 4,
    tags: ["emergency", "urgent"],
    sentiment: "urgent",
    lastMessage: "We'll be there in 15 minutes!",
    messages: [
      { role: "customer", content: "My pet is limping and won't put weight on the back leg!", timestamp: "11:00 AM" },
      { role: "ai", content: "I'm sorry to hear that. This could be serious. Can you bring your pet in right away? We have an emergency slot available.", timestamp: "11:00 AM" },
      { role: "customer", content: "Yes, we can come now", timestamp: "11:01 AM" },
      { role: "ai", content: "I've reserved an emergency appointment. Please bring your pet in carefully and try to keep them calm. The doctor will be ready to see you.", timestamp: "11:01 AM" },
    ],
  },
];

export default function PetDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const route = useRoute<any>();
  const navigation = useNavigation<any>();

  const { petId } = route.params;
  const [pet, setPet] = useState<Pet | null>(null);
  const [editedPet, setEditedPet] = useState<Pet | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [checkups, setCheckups] = useState<Checkup[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [petImageUri, setPetImageUri] = useState<string | null>(null);
  
  const [showAddHistory, setShowAddHistory] = useState(false);
  const [newCheckup, setNewCheckup] = useState({ symptoms: "", diagnosis: "", notes: "" });
  const [historyAttachments, setHistoryAttachments] = useState<CheckupAttachment[]>([]);
  
  const [showAddRx, setShowAddRx] = useState(false);
  const [newRx, setNewRx] = useState({ medicine: "", dosage: "", duration: "", instructions: "" });
  const [rxAttachments, setRxAttachments] = useState<PrescriptionAttachment[]>([]);
  
  const [editingRxId, setEditingRxId] = useState<string | null>(null);
  const [editedRx, setEditedRx] = useState<Prescription | null>(null);

  useEffect(() => {
    loadData();
  }, [petId]);

  const loadData = async () => {
    const pets = await storage.getPets();
    const foundPet = pets.find((p) => p.id === petId);
    if (foundPet) {
      setPet(foundPet);
      setEditedPet(foundPet);
      
      const petConversations = mockConversations.map((c) => ({
        ...c,
        customerName: foundPet.owner,
        petName: foundPet.name,
      }));
      setConversations(petConversations);
    }

    const storedCheckups = await storage.getCheckups(petId);
    setCheckups(storedCheckups);

    const storedPrescriptions = await storage.getPrescriptions(petId);
    setPrescriptions(storedPrescriptions);

    const storedReminders = await storage.getReminders();
    setReminders(storedReminders.filter((r) => r.petId === petId));
  };

  const handleTabPress = (tab: TabType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveTab(tab);
  };

  const handleSave = async () => {
    if (!editedPet) return;
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await storage.updatePet(petId, editedPet);
    setPet(editedPet);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedPet(pet);
    setIsEditing(false);
  };

  const updateField = (field: keyof Pet, value: string) => {
    if (!editedPet) return;
    setEditedPet({ ...editedPet, [field]: value });
  };

  const getSpeciesImage = () => {
    if (petImageUri) {
      return { uri: petImageUri };
    }
    if (pet?.photoUrl) {
      return { uri: pet.photoUrl };
    }
    if (pet?.species === "dog") {
      return require("../../assets/images/pet-dog.png");
    }
    return require("../../assets/images/pet-cat.png");
  };

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please grant camera roll permissions to change the photo.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setPetImageUri(result.assets[0].uri);
      if (editedPet) {
        setEditedPet({ ...editedPet, photoUrl: result.assets[0].uri });
      }
    }
  };


  const handleAddCheckup = async () => {
    if (!newCheckup.symptoms.trim() || !newCheckup.diagnosis.trim()) {
      Alert.alert("Required", "Please fill in symptoms and diagnosis");
      return;
    }
    
    const checkup: Checkup = {
      id: `checkup_${Date.now()}`,
      petId,
      date: new Date().toISOString().split("T")[0],
      symptoms: newCheckup.symptoms,
      diagnosis: newCheckup.diagnosis,
      notes: newCheckup.notes,
      doctorId: "dr_001",
      attachments: historyAttachments,
    };
    
    const updatedCheckups = [...checkups, checkup];
    setCheckups(updatedCheckups);
    await storage.setCheckups(petId, updatedCheckups);
    
    setNewCheckup({ symptoms: "", diagnosis: "", notes: "" });
    setHistoryAttachments([]);
    setShowAddHistory(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handlePickHistoryImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please grant camera roll permissions.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const isVideo = asset.type === "video";
      const attachment: CheckupAttachment = {
        id: `attach_${Date.now()}`,
        type: isVideo ? "video" : "image",
        uri: asset.uri,
        name: asset.fileName || (isVideo ? "video.mp4" : "image.jpg"),
      };
      setHistoryAttachments([...historyAttachments, attachment]);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handlePickHistoryDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*", "audio/*"],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const isXray = asset.name?.toLowerCase().includes("xray") || asset.name?.toLowerCase().includes("x-ray");
        const isAudio = asset.mimeType?.startsWith("audio/");
        const attachment: CheckupAttachment = {
          id: `attach_${Date.now()}`,
          type: isAudio ? "audio" : isXray ? "xray" : "document",
          uri: asset.uri,
          name: asset.name || "document",
        };
        setHistoryAttachments([...historyAttachments, attachment]);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (err) {
      console.log("Document picker error:", err);
    }
  };

  const handleRemoveHistoryAttachment = (id: string) => {
    setHistoryAttachments(historyAttachments.filter(a => a.id !== id));
  };

  const handleAddRx = async () => {
    if (!newRx.medicine.trim() || !newRx.dosage.trim()) {
      Alert.alert("Required", "Please fill in medicine name and dosage");
      return;
    }
    
    const prescription: Prescription = {
      id: `rx_${Date.now()}`,
      petId,
      medicine: newRx.medicine,
      dosage: newRx.dosage,
      duration: newRx.duration,
      instructions: newRx.instructions,
      date: new Date().toISOString().split("T")[0],
      attachments: rxAttachments,
    };
    
    const updatedPrescriptions = [...prescriptions, prescription];
    setPrescriptions(updatedPrescriptions);
    await storage.setPrescriptions(petId, updatedPrescriptions);
    
    setNewRx({ medicine: "", dosage: "", duration: "", instructions: "" });
    setRxAttachments([]);
    setShowAddRx(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handlePickRxImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please grant camera roll permissions.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const isVideo = asset.type === "video";
      const attachment: PrescriptionAttachment = {
        id: `attach_${Date.now()}`,
        type: isVideo ? "video" : "image",
        uri: asset.uri,
        name: asset.fileName || (isVideo ? "video.mp4" : "image.jpg"),
      };
      setRxAttachments([...rxAttachments, attachment]);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handlePickRxDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const isXray = asset.name?.toLowerCase().includes("xray") || asset.name?.toLowerCase().includes("x-ray");
        const attachment: PrescriptionAttachment = {
          id: `attach_${Date.now()}`,
          type: isXray ? "xray" : "document",
          uri: asset.uri,
          name: asset.name || "document.pdf",
        };
        setRxAttachments([...rxAttachments, attachment]);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (err) {
      console.log("Document picker error:", err);
    }
  };

  const handleRemoveAttachment = (id: string) => {
    setRxAttachments(rxAttachments.filter(a => a.id !== id));
  };

  const handleEditRx = (rx: Prescription) => {
    setEditingRxId(rx.id);
    setEditedRx({ ...rx });
  };

  const handleSaveRx = async () => {
    if (!editedRx) return;
    
    const updatedPrescriptions = prescriptions.map(rx => 
      rx.id === editedRx.id ? editedRx : rx
    );
    setPrescriptions(updatedPrescriptions);
    await storage.setPrescriptions(petId, updatedPrescriptions);
    
    setEditingRxId(null);
    setEditedRx(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDeleteRx = async (id: string) => {
    Alert.alert("Delete Prescription", "Are you sure you want to delete this prescription?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const updatedPrescriptions = prescriptions.filter(rx => rx.id !== id);
          setPrescriptions(updatedPrescriptions);
          await storage.setPrescriptions(petId, updatedPrescriptions);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        },
      },
    ]);
  };

  const getAttachmentIcon = (type: string): keyof typeof Feather.glyphMap => {
    switch (type) {
      case "video": return "video";
      case "xray": return "image";
      case "document": return "file-text";
      case "audio": return "mic";
      default: return "image";
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "hot_lead":
        return { bg: theme.hotLeadBg, text: theme.hotLead };
      case "warm_lead":
        return { bg: theme.warmLeadBg, text: theme.warmLead };
      default:
        return { bg: theme.coldLeadBg, text: theme.coldLead };
    }
  };

  if (!pet || !editedPet) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.backgroundRoot }]}>
        <ThemedText type="body">Loading...</ThemedText>
      </View>
    );
  }

  const tabs: { key: TabType; label: string; icon: keyof typeof Feather.glyphMap }[] = [
    { key: "overview", label: "Info", icon: "info" },
    { key: "history", label: "History", icon: "clock" },
    { key: "prescriptions", label: "Rx", icon: "file-text" },
    { key: "reminders", label: "Alerts", icon: "bell" },
    { key: "conversations", label: "Chats", icon: "message-circle" },
  ];

  const renderEditableField = (
    label: string,
    value: string,
    field: keyof Pet,
    icon: keyof typeof Feather.glyphMap,
    iconBg: string,
    iconColor: string,
    keyboardType: "default" | "email-address" | "phone-pad" = "default"
  ) => (
    <View style={styles.infoRow}>
      <View style={[styles.infoIcon, { backgroundColor: iconBg }]}>
        <Feather name={icon} size={16} color={iconColor} />
      </View>
      <View style={styles.infoContent}>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {label}
        </ThemedText>
        {isEditing ? (
          <TextInput
            style={[styles.editInput, { color: theme.text, borderBottomColor: theme.border }]}
            value={value}
            onChangeText={(text) => updateField(field, text)}
            placeholder={label}
            placeholderTextColor={theme.textSecondary}
            keyboardType={keyboardType}
            autoCapitalize={keyboardType === "email-address" ? "none" : "words"}
          />
        ) : (
          <ThemedText type="body">{value || "Not set"}</ThemedText>
        )}
      </View>
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <View style={styles.tabContent}>
            <View style={[styles.infoCard, { backgroundColor: theme.backgroundDefault }]}>
              <View style={styles.sectionHeader}>
                <ThemedText type="body" style={styles.sectionLabel}>
                  Owner Information
                </ThemedText>
                {!isEditing ? (
                  <Pressable onPress={() => setIsEditing(true)}>
                    <Feather name="edit-2" size={18} color={theme.primary} />
                  </Pressable>
                ) : null}
              </View>
              {renderEditableField("Owner Name", editedPet.owner, "owner", "user", theme.primaryLight, theme.primary)}
              {renderEditableField("Phone", editedPet.ownerPhone, "ownerPhone", "phone", theme.successLight, theme.success, "phone-pad")}
              {renderEditableField("Email", editedPet.ownerEmail, "ownerEmail", "mail", theme.warningLight, theme.warning, "email-address")}
            </View>

            <View style={[styles.infoCard, { backgroundColor: theme.backgroundDefault }]}>
              <View style={styles.sectionHeader}>
                <ThemedText type="body" style={styles.sectionLabel}>
                  Pet Details
                </ThemedText>
              </View>
              {renderEditableField("Pet Name", editedPet.name, "name", "heart", theme.dangerLight, theme.danger)}
              {renderEditableField("Breed", editedPet.breed, "breed", "tag", theme.primaryLight, theme.primary)}
              {renderEditableField("Age", editedPet.age, "age", "calendar", theme.successLight, theme.success)}
              
              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: theme.warningLight }]}>
                  <Feather name="users" size={16} color={theme.warning} />
                </View>
                <View style={styles.infoContent}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Gender
                  </ThemedText>
                  {isEditing ? (
                    <View style={styles.genderSelector}>
                      {["male", "female"].map((g) => (
                        <Pressable
                          key={g}
                          style={[
                            styles.genderOption,
                            { backgroundColor: editedPet.gender === g ? theme.primary : theme.backgroundSecondary },
                          ]}
                          onPress={() => updateField("gender", g as "male" | "female")}
                        >
                          <ThemedText
                            type="small"
                            style={{ color: editedPet.gender === g ? "#FFFFFF" : theme.text }}
                          >
                            {g.charAt(0).toUpperCase() + g.slice(1)}
                          </ThemedText>
                        </Pressable>
                      ))}
                    </View>
                  ) : (
                    <ThemedText type="body">{pet.gender.charAt(0).toUpperCase() + pet.gender.slice(1)}</ThemedText>
                  )}
                </View>
              </View>

              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: theme.primaryLight }]}>
                  <Feather name="github" size={16} color={theme.primary} />
                </View>
                <View style={styles.infoContent}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Species
                  </ThemedText>
                  {isEditing ? (
                    <View style={styles.speciesSelector}>
                      {["dog", "cat", "bird", "rabbit", "other"].map((s) => (
                        <Pressable
                          key={s}
                          style={[
                            styles.speciesOption,
                            { backgroundColor: editedPet.species === s ? theme.primary : theme.backgroundSecondary },
                          ]}
                          onPress={() => updateField("species", s as Pet["species"])}
                        >
                          <ThemedText
                            type="small"
                            style={{ color: editedPet.species === s ? "#FFFFFF" : theme.text, fontSize: 11 }}
                          >
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                          </ThemedText>
                        </Pressable>
                      ))}
                    </View>
                  ) : (
                    <ThemedText type="body">{pet.species.charAt(0).toUpperCase() + pet.species.slice(1)}</ThemedText>
                  )}
                </View>
              </View>
            </View>

            {isEditing ? (
              <View style={styles.editActions}>
                <Button onPress={handleSave} style={styles.saveButton}>
                  Save Changes
                </Button>
                <Pressable style={styles.cancelButton} onPress={handleCancel}>
                  <ThemedText type="body" style={{ color: theme.textSecondary }}>
                    Cancel
                  </ThemedText>
                </Pressable>
              </View>
            ) : null}

            {pet.medicalAlerts && pet.medicalAlerts.length > 0 ? (
              <View style={styles.alertsSection}>
                <ThemedText type="body" style={styles.sectionLabel}>
                  Medical Alerts
                </ThemedText>
                {pet.medicalAlerts.map((alert, index) => (
                  <View
                    key={index}
                    style={[styles.alertItem, { backgroundColor: theme.dangerLight }]}
                  >
                    <Feather name="alert-circle" size={16} color={theme.danger} />
                    <ThemedText type="body" style={{ color: theme.danger, marginLeft: Spacing.sm, flex: 1 }}>
                      {alert}
                    </ThemedText>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        );

      case "history":
        return (
          <View style={styles.tabContent}>
            <Pressable 
              style={[styles.addButton, { backgroundColor: theme.primary }]}
              onPress={() => setShowAddHistory(true)}
            >
              <Feather name="plus" size={18} color="#FFFFFF" />
              <ThemedText type="body" style={{ color: "#FFFFFF", marginLeft: Spacing.sm }}>
                Add History Entry
              </ThemedText>
            </Pressable>
            
            {showAddHistory ? (
              <View style={[styles.addFormCard, { backgroundColor: theme.backgroundDefault }]}>
                <ThemedText type="body" style={styles.formTitle}>New History Entry</ThemedText>
                <TextInput
                  style={[styles.formInput, { backgroundColor: theme.backgroundSecondary, color: theme.text }]}
                  placeholder="Symptoms"
                  placeholderTextColor={theme.textSecondary}
                  value={newCheckup.symptoms}
                  onChangeText={(text) => setNewCheckup({ ...newCheckup, symptoms: text })}
                  multiline
                />
                <TextInput
                  style={[styles.formInput, { backgroundColor: theme.backgroundSecondary, color: theme.text }]}
                  placeholder="Diagnosis"
                  placeholderTextColor={theme.textSecondary}
                  value={newCheckup.diagnosis}
                  onChangeText={(text) => setNewCheckup({ ...newCheckup, diagnosis: text })}
                  multiline
                />
                <TextInput
                  style={[styles.formInput, { backgroundColor: theme.backgroundSecondary, color: theme.text }]}
                  placeholder="Notes (optional)"
                  placeholderTextColor={theme.textSecondary}
                  value={newCheckup.notes}
                  onChangeText={(text) => setNewCheckup({ ...newCheckup, notes: text })}
                  multiline
                />
                
                <View style={styles.attachmentSection}>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm }}>
                    Attachments (X-rays, Images, Videos, Audio)
                  </ThemedText>
                  <View style={styles.attachmentButtons}>
                    <Pressable 
                      style={[styles.attachButton, { backgroundColor: theme.primaryLight }]}
                      onPress={handlePickHistoryImage}
                    >
                      <Feather name="image" size={16} color={theme.primary} />
                      <ThemedText type="small" style={{ color: theme.primary, marginLeft: 4 }}>Photo/Video</ThemedText>
                    </Pressable>
                    <Pressable 
                      style={[styles.attachButton, { backgroundColor: theme.warningLight }]}
                      onPress={handlePickHistoryDocument}
                    >
                      <Feather name="file" size={16} color={theme.warning} />
                      <ThemedText type="small" style={{ color: theme.warning, marginLeft: 4 }}>X-ray/Doc/Audio</ThemedText>
                    </Pressable>
                  </View>
                  
                  {historyAttachments.length > 0 ? (
                    <View style={styles.attachmentsList}>
                      {historyAttachments.map((attach) => (
                        <View key={attach.id} style={[styles.attachmentItem, { backgroundColor: theme.backgroundSecondary }]}>
                          <Feather name={getAttachmentIcon(attach.type)} size={16} color={theme.text} />
                          <ThemedText type="small" style={{ flex: 1, marginLeft: Spacing.sm }} numberOfLines={1}>
                            {attach.name}
                          </ThemedText>
                          <Pressable onPress={() => handleRemoveHistoryAttachment(attach.id)}>
                            <Feather name="x" size={16} color={theme.danger} />
                          </Pressable>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
                
                <View style={styles.formButtons}>
                  <Pressable 
                    style={[styles.formButton, { backgroundColor: theme.primary }]}
                    onPress={handleAddCheckup}
                  >
                    <ThemedText type="body" style={{ color: "#FFFFFF" }}>Save</ThemedText>
                  </Pressable>
                  <Pressable 
                    style={[styles.formButton, { backgroundColor: theme.backgroundSecondary }]}
                    onPress={() => {
                      setShowAddHistory(false);
                      setNewCheckup({ symptoms: "", diagnosis: "", notes: "" });
                      setHistoryAttachments([]);
                    }}
                  >
                    <ThemedText type="body">Cancel</ThemedText>
                  </Pressable>
                </View>
              </View>
            ) : null}
            
            {checkups.length > 0 ? (
              checkups.map((checkup) => (
                <View
                  key={checkup.id}
                  style={[styles.historyCard, { backgroundColor: theme.backgroundDefault }]}
                >
                  <View style={styles.historyHeader}>
                    <ThemedText type="body" style={styles.historyDate}>
                      {checkup.date}
                    </ThemedText>
                    {checkup.attachments && checkup.attachments.length > 0 ? (
                      <View style={styles.attachmentBadges}>
                        {checkup.attachments.map((a) => (
                          <View key={a.id} style={[styles.attachBadge, { backgroundColor: theme.primaryLight }]}>
                            <Feather name={getAttachmentIcon(a.type)} size={12} color={theme.primary} />
                          </View>
                        ))}
                      </View>
                    ) : null}
                  </View>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Symptoms: {checkup.symptoms}
                  </ThemedText>
                  <ThemedText type="body" style={{ marginTop: Spacing.sm }}>
                    Diagnosis: {checkup.diagnosis}
                  </ThemedText>
                  {checkup.notes ? (
                    <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>
                      Notes: {checkup.notes}
                    </ThemedText>
                  ) : null}
                  {checkup.attachments && checkup.attachments.length > 0 ? (
                    <View style={styles.historyAttachments}>
                      {checkup.attachments.map((attach) => (
                        <View key={attach.id} style={[styles.historyAttachItem, { backgroundColor: theme.backgroundSecondary }]}>
                          <Feather name={getAttachmentIcon(attach.type)} size={14} color={theme.text} />
                          <ThemedText type="small" style={{ marginLeft: 4 }} numberOfLines={1}>
                            {attach.name}
                          </ThemedText>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              ))
            ) : !showAddHistory ? (
              <View style={[styles.emptyTab, { backgroundColor: theme.backgroundDefault }]}>
                <Feather name="clock" size={48} color={theme.textSecondary} />
                <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.lg }}>
                  No checkup history yet
                </ThemedText>
              </View>
            ) : null}
          </View>
        );

      case "prescriptions":
        return (
          <View style={styles.tabContent}>
            <Pressable 
              style={[styles.addButton, { backgroundColor: theme.primary }]}
              onPress={() => setShowAddRx(true)}
            >
              <Feather name="plus" size={18} color="#FFFFFF" />
              <ThemedText type="body" style={{ color: "#FFFFFF", marginLeft: Spacing.sm }}>
                Add Prescription
              </ThemedText>
            </Pressable>
            
            {showAddRx ? (
              <View style={[styles.addFormCard, { backgroundColor: theme.backgroundDefault }]}>
                <ThemedText type="body" style={styles.formTitle}>New Prescription</ThemedText>
                <TextInput
                  style={[styles.formInput, { backgroundColor: theme.backgroundSecondary, color: theme.text }]}
                  placeholder="Medicine Name"
                  placeholderTextColor={theme.textSecondary}
                  value={newRx.medicine}
                  onChangeText={(text) => setNewRx({ ...newRx, medicine: text })}
                />
                <TextInput
                  style={[styles.formInput, { backgroundColor: theme.backgroundSecondary, color: theme.text }]}
                  placeholder="Dosage (e.g., 10mg twice daily)"
                  placeholderTextColor={theme.textSecondary}
                  value={newRx.dosage}
                  onChangeText={(text) => setNewRx({ ...newRx, dosage: text })}
                />
                <TextInput
                  style={[styles.formInput, { backgroundColor: theme.backgroundSecondary, color: theme.text }]}
                  placeholder="Duration (e.g., 7 days)"
                  placeholderTextColor={theme.textSecondary}
                  value={newRx.duration}
                  onChangeText={(text) => setNewRx({ ...newRx, duration: text })}
                />
                <TextInput
                  style={[styles.formInput, { backgroundColor: theme.backgroundSecondary, color: theme.text }]}
                  placeholder="Instructions"
                  placeholderTextColor={theme.textSecondary}
                  value={newRx.instructions}
                  onChangeText={(text) => setNewRx({ ...newRx, instructions: text })}
                  multiline
                />
                
                <View style={styles.attachmentSection}>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm }}>
                    Attachments (Images, Videos, X-rays)
                  </ThemedText>
                  <View style={styles.attachmentButtons}>
                    <Pressable 
                      style={[styles.attachButton, { backgroundColor: theme.primaryLight }]}
                      onPress={handlePickRxImage}
                    >
                      <Feather name="image" size={16} color={theme.primary} />
                      <ThemedText type="small" style={{ color: theme.primary, marginLeft: 4 }}>Photo/Video</ThemedText>
                    </Pressable>
                    <Pressable 
                      style={[styles.attachButton, { backgroundColor: theme.warningLight }]}
                      onPress={handlePickRxDocument}
                    >
                      <Feather name="file" size={16} color={theme.warning} />
                      <ThemedText type="small" style={{ color: theme.warning, marginLeft: 4 }}>X-ray/Doc</ThemedText>
                    </Pressable>
                  </View>
                  
                  {rxAttachments.length > 0 ? (
                    <View style={styles.attachmentsList}>
                      {rxAttachments.map((attach) => (
                        <View key={attach.id} style={[styles.attachmentItem, { backgroundColor: theme.backgroundSecondary }]}>
                          <Feather name={getAttachmentIcon(attach.type)} size={16} color={theme.text} />
                          <ThemedText type="small" style={{ flex: 1, marginLeft: Spacing.sm }} numberOfLines={1}>
                            {attach.name}
                          </ThemedText>
                          <Pressable onPress={() => handleRemoveAttachment(attach.id)}>
                            <Feather name="x" size={16} color={theme.danger} />
                          </Pressable>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
                
                <View style={styles.formButtons}>
                  <Pressable 
                    style={[styles.formButton, { backgroundColor: theme.primary }]}
                    onPress={handleAddRx}
                  >
                    <ThemedText type="body" style={{ color: "#FFFFFF" }}>Save</ThemedText>
                  </Pressable>
                  <Pressable 
                    style={[styles.formButton, { backgroundColor: theme.backgroundSecondary }]}
                    onPress={() => {
                      setShowAddRx(false);
                      setNewRx({ medicine: "", dosage: "", duration: "", instructions: "" });
                      setRxAttachments([]);
                    }}
                  >
                    <ThemedText type="body">Cancel</ThemedText>
                  </Pressable>
                </View>
              </View>
            ) : null}
            
            {prescriptions.length > 0 ? (
              <View style={[styles.rxTable, { backgroundColor: theme.backgroundDefault }]}>
                <View style={[styles.rxTableHeader, { borderBottomColor: theme.border }]}>
                  <ThemedText type="small" style={[styles.rxTableCol, styles.rxColMedicine, { fontWeight: "600" }]}>
                    Medicine
                  </ThemedText>
                  <ThemedText type="small" style={[styles.rxTableCol, styles.rxColDosage, { fontWeight: "600" }]}>
                    Dosage
                  </ThemedText>
                  <ThemedText type="small" style={[styles.rxTableCol, styles.rxColDuration, { fontWeight: "600" }]}>
                    Duration
                  </ThemedText>
                  <View style={styles.rxColActions} />
                </View>
                
                {prescriptions.map((rx) => (
                  <View key={rx.id}>
                    {editingRxId === rx.id && editedRx ? (
                      <View style={styles.rxEditRow}>
                        <TextInput
                          style={[styles.rxEditInput, { backgroundColor: theme.backgroundSecondary, color: theme.text }]}
                          value={editedRx.medicine}
                          onChangeText={(text) => setEditedRx({ ...editedRx, medicine: text })}
                          placeholder="Medicine"
                          placeholderTextColor={theme.textSecondary}
                        />
                        <TextInput
                          style={[styles.rxEditInput, { backgroundColor: theme.backgroundSecondary, color: theme.text }]}
                          value={editedRx.dosage}
                          onChangeText={(text) => setEditedRx({ ...editedRx, dosage: text })}
                          placeholder="Dosage"
                          placeholderTextColor={theme.textSecondary}
                        />
                        <TextInput
                          style={[styles.rxEditInput, { backgroundColor: theme.backgroundSecondary, color: theme.text }]}
                          value={editedRx.duration}
                          onChangeText={(text) => setEditedRx({ ...editedRx, duration: text })}
                          placeholder="Duration"
                          placeholderTextColor={theme.textSecondary}
                        />
                        <TextInput
                          style={[styles.rxEditInput, { backgroundColor: theme.backgroundSecondary, color: theme.text }]}
                          value={editedRx.instructions}
                          onChangeText={(text) => setEditedRx({ ...editedRx, instructions: text })}
                          placeholder="Instructions"
                          placeholderTextColor={theme.textSecondary}
                          multiline
                        />
                        <View style={styles.rxEditButtons}>
                          <Pressable 
                            style={[styles.rxEditBtn, { backgroundColor: theme.success }]}
                            onPress={handleSaveRx}
                          >
                            <Feather name="check" size={14} color="#FFFFFF" />
                          </Pressable>
                          <Pressable 
                            style={[styles.rxEditBtn, { backgroundColor: theme.danger }]}
                            onPress={() => {
                              setEditingRxId(null);
                              setEditedRx(null);
                            }}
                          >
                            <Feather name="x" size={14} color="#FFFFFF" />
                          </Pressable>
                        </View>
                      </View>
                    ) : (
                      <View style={[styles.rxTableRow, { borderBottomColor: theme.border }]}>
                        <ThemedText type="small" style={[styles.rxTableCol, styles.rxColMedicine]} numberOfLines={1}>
                          {rx.medicine}
                        </ThemedText>
                        <ThemedText type="small" style={[styles.rxTableCol, styles.rxColDosage]} numberOfLines={1}>
                          {rx.dosage}
                        </ThemedText>
                        <ThemedText type="small" style={[styles.rxTableCol, styles.rxColDuration]} numberOfLines={1}>
                          {rx.duration}
                        </ThemedText>
                        <View style={styles.rxColActions}>
                          <Pressable 
                            style={styles.rxActionBtn}
                            onPress={() => handleEditRx(rx)}
                          >
                            <Feather name="edit-2" size={14} color={theme.primary} />
                          </Pressable>
                          <Pressable 
                            style={styles.rxActionBtn}
                            onPress={() => handleDeleteRx(rx.id)}
                          >
                            <Feather name="trash-2" size={14} color={theme.danger} />
                          </Pressable>
                        </View>
                      </View>
                    )}
                    
                    {rx.attachments && rx.attachments.length > 0 ? (
                      <View style={styles.rxAttachmentRow}>
                        {rx.attachments.map((attach) => (
                          <View key={attach.id} style={[styles.rxAttachBadge, { backgroundColor: theme.primaryLight }]}>
                            <Feather name={getAttachmentIcon(attach.type)} size={12} color={theme.primary} />
                            <ThemedText type="small" style={{ color: theme.primary, marginLeft: 4, fontSize: 10 }}>
                              {attach.type}
                            </ThemedText>
                          </View>
                        ))}
                      </View>
                    ) : null}
                    
                    {rx.instructions ? (
                      <ThemedText type="small" style={[styles.rxInstructions, { color: theme.textSecondary }]}>
                        {rx.instructions}
                      </ThemedText>
                    ) : null}
                  </View>
                ))}
              </View>
            ) : !showAddRx ? (
              <View style={[styles.emptyTab, { backgroundColor: theme.backgroundDefault }]}>
                <Feather name="file-text" size={48} color={theme.textSecondary} />
                <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.lg }}>
                  No prescriptions yet
                </ThemedText>
              </View>
            ) : null}
          </View>
        );

      case "reminders":
        return (
          <View style={styles.tabContent}>
            {reminders.length > 0 ? (
              reminders.map((reminder) => (
                <View
                  key={reminder.id}
                  style={[styles.reminderCard, { backgroundColor: theme.backgroundDefault }]}
                >
                  <View style={[styles.reminderIcon, { backgroundColor: theme.warningLight }]}>
                    <Feather name="bell" size={18} color={theme.warning} />
                  </View>
                  <View style={styles.reminderContent}>
                    <ThemedText type="body">{reminder.title}</ThemedText>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>
                      Due: {reminder.dueDate}
                    </ThemedText>
                  </View>
                </View>
              ))
            ) : (
              <View style={[styles.emptyTab, { backgroundColor: theme.backgroundDefault }]}>
                <Feather name="bell-off" size={48} color={theme.textSecondary} />
                <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.lg }}>
                  No reminders set
                </ThemedText>
              </View>
            )}
          </View>
        );

      case "conversations":
        return (
          <View style={styles.tabContent}>
            {conversations.length > 0 ? (
              conversations.map((conv) => {
                const categoryColor = getCategoryColor(conv.category);
                return (
                  <View
                    key={conv.id}
                    style={[styles.conversationCard, { backgroundColor: theme.backgroundDefault }]}
                  >
                    <View style={styles.convHeader}>
                      <View style={styles.convHeaderLeft}>
                        <ThemedText type="body" style={styles.convDate}>
                          {conv.startTime}
                        </ThemedText>
                        <View style={[styles.convBadge, { backgroundColor: categoryColor.bg }]}>
                          <ThemedText type="small" style={{ color: categoryColor.text, fontSize: 10 }}>
                            {conv.category.replace("_", " ").toUpperCase()}
                          </ThemedText>
                        </View>
                      </View>
                      <ThemedText type="small" style={{ color: theme.textSecondary }}>
                        {conv.duration}
                      </ThemedText>
                    </View>
                    
                    <View style={styles.convMessages}>
                      {conv.messages.slice(0, 4).map((msg, idx) => (
                        <View
                          key={idx}
                          style={[
                            styles.convMessage,
                            msg.role === "customer" ? styles.customerMsg : styles.aiMsg,
                            {
                              backgroundColor: msg.role === "customer" ? theme.primaryLight : theme.backgroundSecondary,
                            },
                          ]}
                        >
                          <ThemedText type="small" style={{ color: theme.text }} numberOfLines={2}>
                            {msg.content}
                          </ThemedText>
                          <ThemedText type="small" style={{ color: theme.textSecondary, fontSize: 10, marginTop: 2 }}>
                            {msg.timestamp}
                          </ThemedText>
                        </View>
                      ))}
                      {conv.messages.length > 4 ? (
                        <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center", marginTop: Spacing.sm }}>
                          +{conv.messages.length - 4} more messages
                        </ThemedText>
                      ) : null}
                    </View>

                    <View style={styles.convFooter}>
                      <View style={styles.convTags}>
                        {conv.tags.slice(0, 2).map((tag, idx) => (
                          <View key={idx} style={[styles.convTag, { backgroundColor: theme.backgroundSecondary }]}>
                            <ThemedText type="small" style={{ color: theme.textSecondary, fontSize: 10 }}>
                              {tag.replace("_", " ")}
                            </ThemedText>
                          </View>
                        ))}
                      </View>
                      <View style={styles.convStats}>
                        <Feather name="message-circle" size={12} color={theme.textSecondary} />
                        <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
                          {conv.messageCount}
                        </ThemedText>
                      </View>
                    </View>

                  </View>
                );
              })
            ) : (
              <View style={[styles.emptyTab, { backgroundColor: theme.backgroundDefault }]}>
                <Feather name="message-circle" size={48} color={theme.textSecondary} />
                <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.lg }}>
                  No conversations yet
                </ThemedText>
              </View>
            )}
          </View>
        );
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Pressable onPress={handlePickImage} style={styles.imageContainer}>
          <Image source={getSpeciesImage()} style={styles.petImage} />
          <View style={[styles.editImageBadge, { backgroundColor: theme.primary }]}>
            <Feather name="camera" size={12} color="#FFFFFF" />
          </View>
        </Pressable>
        <View style={styles.headerInfo}>
          <View style={styles.headerRow}>
            <ThemedText type="h3">{pet.name}</ThemedText>
            <View style={[styles.petBadge, { backgroundColor: theme.primaryLight }]}>
              <ThemedText type="small" style={{ color: theme.primary }}>
                {pet.number}
              </ThemedText>
            </View>
          </View>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            {pet.breed} - {pet.age}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>
            Last visit: {pet.lastVisit}
          </ThemedText>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabBarScroll}
        contentContainerStyle={styles.tabBarContent}
      >
        <View style={[styles.tabBar, { backgroundColor: theme.backgroundDefault }]}>
          {tabs.map((tab) => (
            <Pressable
              key={tab.key}
              style={[
                styles.tab,
                activeTab === tab.key && [styles.activeTab, { backgroundColor: theme.primary }],
              ]}
              onPress={() => handleTabPress(tab.key)}
            >
              <Feather
                name={tab.icon}
                size={14}
                color={activeTab === tab.key ? "#FFFFFF" : theme.textSecondary}
              />
              <ThemedText
                type="small"
                style={{
                  color: activeTab === tab.key ? "#FFFFFF" : theme.textSecondary,
                  marginLeft: 4,
                  fontSize: 12,
                }}
              >
                {tab.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {renderTabContent()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    marginBottom: Spacing["2xl"],
  },
  imageContainer: {
    position: "relative",
    marginRight: Spacing.lg,
  },
  petImage: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.lg,
  },
  editImageBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  headerInfo: {
    flex: 1,
    justifyContent: "center",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  petBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
    marginLeft: Spacing.sm,
  },
  tabBarScroll: {
    marginBottom: Spacing.xl,
  },
  tabBarContent: {
    paddingRight: Spacing.lg,
  },
  tabBar: {
    flexDirection: "row",
    borderRadius: BorderRadius.lg,
    padding: Spacing.xs,
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    marginRight: Spacing.xs,
  },
  activeTab: {},
  tabContent: {},
  infoCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.lg,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  editInput: {
    fontSize: 16,
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    marginTop: 2,
  },
  genderSelector: {
    flexDirection: "row",
    marginTop: Spacing.xs,
  },
  genderOption: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginRight: Spacing.sm,
  },
  speciesSelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: Spacing.xs,
  },
  speciesOption: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginRight: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  editActions: {
    marginBottom: Spacing.lg,
  },
  saveButton: {
    marginBottom: Spacing.md,
  },
  cancelButton: {
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  alertsSection: {
    marginBottom: Spacing.lg,
  },
  sectionLabel: {
    fontWeight: "600",
    marginBottom: Spacing.md,
  },
  alertItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  historyCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  historyHeader: {
    marginBottom: Spacing.sm,
  },
  historyDate: {
    fontWeight: "600",
  },
  rxCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  rxName: {
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  reminderCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  reminderIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  reminderContent: {
    flex: 1,
  },
  conversationCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  convHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  convHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  convDate: {
    fontWeight: "600",
    marginRight: Spacing.sm,
  },
  convBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  convMessages: {
    marginBottom: Spacing.md,
  },
  convMessage: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  customerMsg: {
    marginLeft: Spacing["2xl"],
  },
  aiMsg: {
    marginRight: Spacing["2xl"],
  },
  convFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  convTags: {
    flexDirection: "row",
  },
  convTag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
    marginRight: Spacing.xs,
  },
  convStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  emptyTab: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing["4xl"],
    borderRadius: BorderRadius.lg,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  addFormCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  formTitle: {
    fontWeight: "600",
    marginBottom: Spacing.lg,
  },
  formInput: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
    fontSize: 14,
    minHeight: 40,
  },
  formButtons: {
    flexDirection: "row",
    marginTop: Spacing.sm,
  },
  formButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.xs,
  },
  attachmentSection: {
    marginBottom: Spacing.md,
  },
  attachmentButtons: {
    flexDirection: "row",
  },
  attachButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    marginRight: Spacing.sm,
  },
  attachmentsList: {
    marginTop: Spacing.md,
  },
  attachmentItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.xs,
  },
  rxTable: {
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  rxTableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
  },
  rxTableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
  },
  rxTableCol: {
    paddingRight: Spacing.sm,
  },
  rxColMedicine: {
    flex: 2,
  },
  rxColDosage: {
    flex: 2,
  },
  rxColDuration: {
    flex: 1,
  },
  rxColActions: {
    flexDirection: "row",
    width: 60,
    justifyContent: "flex-end",
  },
  rxActionBtn: {
    padding: Spacing.xs,
    marginLeft: Spacing.xs,
  },
  rxEditRow: {
    padding: Spacing.md,
    borderBottomWidth: 1,
  },
  rxEditInput: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    fontSize: 14,
  },
  rxEditButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: Spacing.xs,
  },
  rxEditBtn: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: Spacing.sm,
  },
  rxAttachmentRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  rxAttachBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 2,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.xs,
    marginRight: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  rxInstructions: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    fontSize: 12,
  },
  attachmentBadges: {
    flexDirection: "row",
    marginLeft: Spacing.sm,
  },
  attachBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  },
  historyAttachments: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: Spacing.md,
  },
  historyAttachItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginRight: Spacing.xs,
    marginBottom: Spacing.xs,
  },
});
