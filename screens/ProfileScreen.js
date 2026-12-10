import { SafeAreaView } from "react-native-safe-area-context";
import { auth } from "../services/firebase";
import { signOut, updateProfile } from "firebase/auth";
import React, { useState, useCallback } from "react";
import {
  ScrollView,
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAccountStorage } from "../utils/accountStorage";
import { useFocusEffect } from "@react-navigation/native";
import AuroraBackground from "../components/AuroraBackground";
import ReminderSettings from "../components/ReminderSettings";
import GlassCard from "../components/GlassCard";
import GradientButton from "../components/GradientButton";
import { COLORS, GRADIENTS } from "../constants/theme";

export default function ProfileScreen() {
  const AsyncStorage = useAccountStorage();
  const [name, setName] = useState("TimeCapsule User");
  const [editingName, setEditingName] = useState("");
  const [memoriesCount, setMemoriesCount] = useState(null);
  const [capsulesCount, setCapsulesCount] = useState(null);

  const loadProfileData = async () => {
    const accountName = auth.currentUser?.displayName || "TimeCapsule User";
    setName(accountName);
    setEditingName(accountName);
    setMemoriesCount(null);
    setCapsulesCount(null);
    try {
      const storedName = await AsyncStorage.getItem("profileName");

      if (storedName && !auth.currentUser?.displayName) {
        setName(storedName);
        setEditingName(storedName);
      } else {
        setName(auth.currentUser?.displayName || "TimeCapsule User");
        setEditingName(auth.currentUser?.displayName || "TimeCapsule User");
      }
    } catch (error) {
      console.warn("Local profile name unavailable:", error.message);
    }
    try {
      const [memories, capsules] = await Promise.all([
        AsyncStorage.getItem("memories"),
        AsyncStorage.getItem("capsules"),
      ]);
      setMemoriesCount(JSON.parse(memories).length);
      setCapsulesCount(JSON.parse(capsules).length);
    } catch (error) {
      console.error("Error loading profile:", error);
      Alert.alert(
        "Loading Error",
        "Your account is signed in, but vault statistics could not be loaded.",
      );
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProfileData();
    }, []),
  );

  const saveName = async () => {
    if (!editingName.trim()) {
      Alert.alert("Invalid Name", "Please enter your name.");
      return;
    }
    try {
      const updatedName = editingName.trim();
      await updateProfile(auth.currentUser, { displayName: updatedName });
      await AsyncStorage.setItem("profileName", updatedName);
      setName(updatedName);
      setEditingName(updatedName);
      Alert.alert(
        "Profile Updated!",
        "Your display name has been saved successfully.",
      );
    } catch (error) {
      console.error("Error saving profile:", error);
      Alert.alert("Error", "Could not update your profile.");
    }
  };

  const initial = name.trim().charAt(0).toUpperCase() || "T";

  return (
    <SafeAreaView style={styles.container}>
      <AuroraBackground />
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.eyebrow}>YOUR PERSONAL SPACE</Text>
        <Text style={styles.heading}>My Profile</Text>
        <Text style={styles.subtitle}>A little space that belongs to you.</Text>

        <View style={styles.profileHeader}>
          <LinearGradient
            colors={GRADIENTS.action}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatarRing}
          >
            <View style={styles.avatarInner}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
          </LinearGradient>
          <Text style={styles.profileName}>{name}</Text>
          <View style={styles.memberPill}>
            {/* <Ionicons name="sparkles" size={13} color={COLORS.cyan} /> */}
            <Text style={styles.profileDescription}>TimeCapsule Member</Text>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <Ionicons
            name="person-circle-outline"
            size={21}
            color={COLORS.cyan}
          />
          <Text style={styles.sectionTitle}>Personal Information</Text>
        </View>
        <GlassCard style={styles.card}>
          <Text style={styles.label}>DISPLAY NAME</Text>
          <TextInput
            style={styles.input}
            value={editingName}
            onChangeText={setEditingName}
            placeholder="Enter your name"
            placeholderTextColor={COLORS.muted}
            maxLength={40}
            selectionColor={COLORS.violetLight}
          />
          <GradientButton
            title="Save Profile"
            icon="checkmark-circle-outline"
            onPress={saveName}
            style={styles.saveButton}
          />
        </GlassCard>

        <View style={styles.sectionHeading}>
          <Ionicons name="stats-chart-outline" size={19} color={COLORS.cyan} />
          <Text style={styles.sectionTitle}>My Activity</Text>
        </View>
        <View style={styles.statsContainer}>
          <GlassCard style={styles.statCard} padding={17}>
            <View style={styles.statIconWrap}>
              <Ionicons
                name="images-outline"
                size={21}
                color={COLORS.violetLight}
              />
            </View>
            <Text style={styles.statNumber}>{memoriesCount ?? "—"}</Text>
            <Text style={styles.statLabel}>Memories saved</Text>
          </GlassCard>
          <GlassCard style={styles.statCard} padding={17}>
            <View style={[styles.statIconWrap, styles.cyanIconWrap]}>
              <Ionicons
                name="hourglass-outline"
                size={21}
                color={COLORS.cyan}
              />
            </View>
            <Text style={styles.statNumber}>{capsulesCount ?? "—"}</Text>
            <Text style={styles.statLabel}>Time capsules</Text>
          </GlassCard>
        </View>

        <View style={styles.sectionHeading}>
          <Ionicons
            name="information-circle-outline"
            size={20}
            color={COLORS.cyan}
          />
          <Text style={styles.sectionTitle}>About TimeCapsule</Text>
        </View>
        <GlassCard style={styles.card}>
          <View style={styles.aboutHeader}>
            <LinearGradient colors={GRADIENTS.action} style={styles.aboutIcon}>
              <Ionicons name="hourglass" size={23} color="#FFFFFF" />
            </LinearGradient>
            <View style={styles.aboutHeadingText}>
              <Text style={styles.aboutTitle}>TimeCapsule</Text>
              <Text style={styles.aboutTagline}>
                Preserve today. Discover tomorrow.
              </Text>
            </View>
          </View>
          <Text style={styles.aboutText}>
            TimeCapsule helps you preserve special moments, create meaningful
            memories, and send messages to your future self.
          </Text>
          <View style={styles.divider} />
          <InfoRow label="App Name" value="TimeCapsule" />
          <InfoRow label="Version" value="1.0.0" />
          <InfoRow label="Platform" value="Expo React Native" />
        </GlassCard>

        <ReminderSettings />
        <GlassCard style={{ marginTop: 24 }}>
          <Text style={styles.label}>SIGNED IN AS</Text>
          <Text style={{ color: COLORS.text, marginBottom: 16 }}>
            {auth.currentUser?.email}
          </Text>
          <GradientButton
            title="Sign Out"
            variant="ghost"
            icon="log-out-outline"
            onPress={() =>
              Alert.alert(
                "Sign out?",
                "Your saved cloud records will remain in your account.",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Sign out",
                    onPress: async () => {
                      try {
                        await signOut(auth);
                      } catch {
                        Alert.alert("Sign out failed", "Please try again.");
                      }
                    },
                  },
                ],
              )
            }
          />
        </GlassCard>
        <Text style={styles.footer}>
          Made to preserve your precious moments 
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: { 
    paddingHorizontal: 22,
    paddingTop: 25,
    paddingBottom: 120, 
  },
  eyebrow: {
    color: COLORS.violetLight,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2.1,
    marginBottom: 8,
  },
  heading: { 
    color: COLORS.white, 
    fontSize: 29, 
    fontWeight: "800" 
  },
  
  subtitle: { 
    color: COLORS.cyan, 
    fontSize: 14, 
    marginTop: 8 
  },

  profileHeader: { alignItems: "center", marginTop: 28, marginBottom: 12 },
  avatarRing: {
    width: 104,
    height: 104,
    borderRadius: 52,
    padding: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInner: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#17112F",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: COLORS.white, fontSize: 42, fontWeight: "800" },
  profileName: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: "800",
    marginTop: 13,
  },
  memberPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 7,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 30,
    backgroundColor: "rgba(79,216,240,0.09)",
    borderWidth: 1,
    borderColor: "rgba(79,216,240,0.2)",
  },
  profileDescription: { color: COLORS.cyan, fontSize: 12, fontWeight: "600" },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 25,
    marginBottom: 12,
  },
  sectionTitle: { color: COLORS.text, fontSize: 17, fontWeight: "800" },
  card: { marginBottom: 2 },
  label: {
    color: COLORS.violetLight,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.3,
    marginBottom: 10,
  },
  input: {
    backgroundColor: "rgba(7,5,20,0.55)",
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: 13,
    padding: 14,
    color: COLORS.white,
    fontSize: 15,
  },
  saveButton: {
    marginTop: 15,
  },
  statsContainer: {
    flexDirection: "row",
    gap: 13,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
  },
  statIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(139,107,255,0.15)",
  },
  cyanIconWrap: {
    backgroundColor: "rgba(79,216,240,0.12)",
  },
  statNumber: {
    color: COLORS.white,
    fontSize: 29,
    fontWeight: "800",
    marginTop: 10,
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  aboutHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  aboutIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  aboutHeadingText: { marginLeft: 12, flex: 1 },
  aboutTitle: { color: COLORS.white, fontSize: 18, fontWeight: "800" },
  aboutTagline: { color: COLORS.cyan, fontSize: 11, marginTop: 3 },
  aboutText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 15,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.surfaceBorder,
    marginVertical: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 13,
  },
  infoLabel: {
    color: COLORS.muted,
    fontSize: 13,
  },
  infoValue: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "600",
  },
  footer: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 30,
    marginBottom: 20,
  },
});
