import React from "react";
import { View, Text, StyleSheet, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import AuroraBackground from "../components/AuroraBackground";
//import GlassCard from '../components/GlassCard';
import GradientButton from "../components/GradientButton";
import { COLORS, FONTS } from "../constants/theme";

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <AuroraBackground />

      <SafeAreaView style={styles.content}>
        <View style={styles.iconCard}>
          <Ionicons
            name="hourglass-outline"
            size={58}
            color={COLORS.violetLight}
          />
        </View>

        <Text style={styles.appName}>TimeCapsule</Text>

        <Text style={styles.tagline}>
          Preserve today.{"\n"}
          <Text style={styles.taglineAccent}>Discover tomorrow.</Text>
        </Text>

        <Text style={styles.description}>
          Save your memories, thoughts and special moments today. Open them
          again when the time is right.
        </Text>

        <GradientButton
          title="Get Started"
          icon="arrow-forward"
          onPress={() => navigation.navigate("Login")}
          style={styles.button}
        />

        <Text style={styles.footer}>
          Your memories. Your moments. Your future.
        </Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },

  iconCard: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginBottom: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(139,107,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(185,168,255,0.18)",
  },

  iconInner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    height: 110,
  },
  appName: {
    color: COLORS.white,
    fontSize: FONTS.display + 4,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  tagline: {
    color: COLORS.textSecondary,
    fontSize: 20,
    lineHeight: 30,
    textAlign: "center",
    marginTop: 14,
    fontWeight: "600",
  },
  taglineAccent: { color: COLORS.violetLight },
  description: {
    color: COLORS.textSecondary,
    fontSize: FONTS.body,
    lineHeight: 24,
    textAlign: "center",
    marginTop: 18,
  },
  button: { width: "100%", marginTop: 36 },
  footer: { color: COLORS.muted, fontSize: FONTS.caption, marginTop: 26 },
});
