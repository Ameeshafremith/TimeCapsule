import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../services/firebase";
import AuroraBackground from "../components/AuroraBackground";
import GlassCard from "../components/GlassCard";
import GradientButton from "../components/GradientButton";
import { COLORS, FONTS, RADII } from "../constants/theme";
const messages = {
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/email-already-in-use": "An account already uses this email.",
  "auth/weak-password": "Choose a stronger password.",
  "auth/network-request-failed":
    "Check your internet connection and try again.",
  "auth/too-many-requests": "Too many attempts. Try again later.",
  "auth/invalid-email": "Enter a valid email address.",
};
export default function AuthScreen({ navigation, route }) {
  const register = route.name === "Register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const lock = useRef(false);
  const submit = async (reset = false) => {
    if (lock.current) return;
    setError("");
    setNotice("");
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))
      return setError("Enter a valid email address.");
    if (!reset && register && !name.trim())
      return setError("Enter your display name.");
    if (!reset && (!password || (register && password.length < 6)))
      return setError(
        register
          ? "Use at least six password characters."
          : "Enter your password.",
      );
    lock.current = true;
    setBusy(true);
    try {
      if (reset) {
        await sendPasswordResetEmail(auth, address);
        setNotice(
          "If an account exists, check your email for reset instructions.",
        );
      } else if (register) {
        const result = await createUserWithEmailAndPassword(
          auth,
          address,
          password,
        );
        await updateProfile(result.user, { displayName: name.trim() });
      } else await signInWithEmailAndPassword(auth, address, password);
    } catch (e) {
      setError(
        messages[e.code] ||
          "The request could not be completed. Please try again.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return (
    <View style={styles.root}>
      <AuroraBackground />
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}
          >
            <Pressable
              disabled={busy}
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons
                name="arrow-back"
                size={26}
                color={COLORS.violetLight}
              />
            </Pressable>
            <Text style={styles.eyebrow}>YOUR PERSONAL MEMORY VAULT</Text>
            <Text style={styles.heading}>
              {register ? "Create your account" : "Welcome back"}
            </Text>
            <Text style={styles.subtitle}>
              {register
                ? "Start preserving your moments."
                : "Sign in to your TimeCapsule."}
            </Text>
            <GlassCard style={{ marginTop: 24 }}>
              {register && (
                <>
                  <Text style={styles.label}>DISPLAY NAME</Text>
                  <TextInput
                    accessibilityLabel="Display name"
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    editable={!busy}
                    maxLength={40}
                    placeholder="Your name"
                    placeholderTextColor={COLORS.muted}
                  />
                </>
              )}
              <Text style={styles.label}>EMAIL</Text>
              <TextInput
                accessibilityLabel="Email"
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                editable={!busy}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                placeholder="you@example.com"
                placeholderTextColor={COLORS.muted}
              />
              <Text style={styles.label}>PASSWORD</Text>
              <View style={styles.password}>
                <TextInput
                  accessibilityLabel="Password"
                  style={[styles.input, { flex: 1, marginBottom: 0 }]}
                  value={password}
                  onChangeText={setPassword}
                  editable={!busy}
                  secureTextEntry={!visible}
                  autoCapitalize="none"
                  placeholder="Password"
                  placeholderTextColor={COLORS.muted}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    visible ? "Hide password" : "Show password"
                  }
                  onPress={() => setVisible(!visible)}
                  style={{ padding: 12 }}
                >
                  <Ionicons
                    name={visible ? "eye-off-outline" : "eye-outline"}
                    size={23}
                    color={COLORS.violetLight}
                  />
                </Pressable>
              </View>
              {!!error && (
                <Text
                  accessibilityLiveRegion="polite"
                  style={{ color: COLORS.danger, marginTop: 12 }}
                >
                  {error}
                </Text>
              )}
              {!!notice && (
                <Text style={{ color: COLORS.success, marginTop: 12 }}>
                  {notice}
                </Text>
              )}
              <GradientButton
                style={{ marginTop: 20 }}
                disabled={busy}
                title={
                  busy
                    ? "Please wait…"
                    : register
                      ? "Create Account"
                      : "Sign In"
                }
                onPress={() => submit()}
              />
              {!register && (
                <Pressable disabled={busy} onPress={() => submit(true)}>
                  <Text style={styles.link}>Forgot password?</Text>
                </Pressable>
              )}
            </GlassCard>
            <Pressable
              disabled={busy}
              onPress={() =>
                navigation.navigate(register ? "Login" : "Register")
              }
            >
              <Text style={styles.link}>
                {register
                  ? "Already have an account? Sign in"
                  : "New here? Create an account"}
              </Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 24, flexGrow: 1, justifyContent: "center" },
  eyebrow: {
    color: COLORS.cyan,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginTop: 28,
  },
  heading: {
    color: COLORS.white,
    fontSize: FONTS.display,
    fontWeight: "800",
    marginTop: 10,
  },
  subtitle: { color: COLORS.textSecondary, fontSize: FONTS.body, marginTop: 8 },
  label: {
    color: COLORS.violetLight,
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 8,
  },
  input: {
    color: COLORS.text,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    borderRadius: RADII.small,
    padding: 14,
    fontSize: 15,
    marginBottom: 18,
    backgroundColor: COLORS.backgroundSecondary,
  },
  password: { flexDirection: "row", alignItems: "center" },
  link: { color: COLORS.cyan, textAlign: "center", padding: 15, fontSize: 14 },
});
