import React from "react";
import { View, Text, Pressable, StyleSheet, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS, GRADIENTS, SHADOWS } from "../constants/theme";

const ICONS = {
  Home: ["home", "home-outline"],
  Memories: ["albums", "albums-outline"],
  Create: ["add", "add"],
  Capsules: ["lock-closed", "lock-closed-outline"],
  Profile: ["person", "person-outline"],
};

export default function GlassTabBar({
  state,
  navigation,
  backgroundRef,
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.outer, { bottom: Math.max(insets.bottom, 10) + 6 }]}>
      <View style={styles.bar}>
        <BlurView
            pointerEvents="none"
            blurTarget={backgroundRef}
            blurMethod="dimezisBlurViewSdk31Plus"
            intensity={65}
            blurReductionFactor={26}
            tint="dark"
            style={StyleSheet.absoluteFill}
        />
        <LinearGradient
            pointerEvents="none"
            colors={[
                "rgba(255, 255, 255, 0.23)",
                "rgba(255, 255, 255, 0.09)",
                "rgba(255, 255, 255, 0.01)",
                "rgba(255, 255, 255, 0.03)",
                "rgba(255,255,255,0.04)",
            ]}
            locations={[0, 0.25, 0.5, 0.75, 1]}
            style={StyleSheet.absoluteFill}
        />

        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const [on, off] = ICONS[route.name] || ["ellipse", "ellipse-outline"];

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented)
              navigation.navigate(route.name);
          };

          if (route.name === "Create") {
            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                accessibilityRole="button"
                accessibilityLabel="Create memory"
                style={styles.createWrap}
              >
                <LinearGradient
                  colors={GRADIENTS.action}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.create, SHADOWS.action]}
                >
                  <Ionicons name="add" size={32} color="#fff" />
                </LinearGradient>
              </Pressable>
            );
          }

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityLabel={route.name}
              style={styles.tab}
            >
              <Ionicons
                name={focused ? on : off}
                size={22}
                color={focused ? COLORS.violetLight : COLORS.muted}
              />
              <Text style={[styles.label, focused && styles.labelActive]}>
                {route.name}
              </Text>
              {focused ? <View style={styles.dot} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { position: "absolute", left: 16, right: 16 },
  bar: {
    height: 68,
    borderRadius: 34,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",
    // backgroundColor: "rgba(14,11,42,0.08)",
    backgroundColor: "transparent",
    elevation: 0,
    boxShadow:
        "0px 5px 18px rgba(0,0,0,0.4), inset 0px 1px 1px rgba(255,255,255,0.3)",
  },

  wash: {
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
  },

  label: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 3,
    fontWeight: "600",
  },

  labelActive: {
    color: COLORS.violetLight,
  },

  dot: {
    position: "absolute",
    bottom: 6,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.magenta,
  },

  createWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  create: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -22,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.4)",
  },
});
