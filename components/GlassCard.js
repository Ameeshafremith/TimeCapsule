import React from "react";
import { View, StyleSheet, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { COLORS, RADII, SHADOWS } from "../constants/theme";

export default function GlassCard({
  children,
  style,
  intensity = 40,
  padding = 18,
}) {
  return (
    <View style={[styles.wrapper, SHADOWS.card, style]}>
      <BlurView
        intensity={intensity}
        tint="dark"
        blurMethod={Platform.OS === "android" ? "none" : undefined}
        style={StyleSheet.absoluteFill}
      />
      {/* frosted wash + light top edge for the glass feel */}
      <View style={[StyleSheet.absoluteFill, styles.wash]} />
      <View style={styles.highlight} />
      <View style={{ padding }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: RADII.large,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  wash: {
    backgroundColor: "rgba(255,255,255,0.05)",
  },

  // highlight: {
  //   position: "absolute",
  //   top: 0,
  //   left: 18,
  //   right: 18,
  //   height: 1,
  //   backgroundColor: COLORS.surfaceHighlight,
  // },
});
