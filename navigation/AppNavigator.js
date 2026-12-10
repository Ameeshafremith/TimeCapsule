import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { onAuthStateChanged } from "firebase/auth";
import { store, session } from "../features/store";
import { auth } from "../services/firebase";
import { COLORS } from "../constants/theme";
import WelcomeScreen from "../screens/WelcomeScreen";
import AuthScreen from "../screens/AuthScreen";
import InsightsScreen from "../screens/InsightsScreen";
import TimelineScreen from "../screens/TimelineScreen";
import ReminderSync from "../components/ReminderSync";
import MainTabNavigator from "./MainTabNavigator";
const Stack = createNativeStackNavigator();
export default function AppNavigator() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(auth));
  const [error, setError] = useState("");
  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(
      auth,
      (value) => {
        store.dispatch(session(value?.uid || null));
        setUser(value);
        setLoading(false);
      },
      () => {
        setError("Session could not be restored. Restart the app.");
        setLoading(false);
      },
    );
  }, []);
  if (!auth || loading || error)
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.background,
          justifyContent: "center",
          alignItems: "center",
          padding: 30,
        }}
      >
        {loading ? (
          <ActivityIndicator color={COLORS.violetLight} />
        ) : (
          <Text style={{ color: COLORS.text, textAlign: "center" }}>
            {error ||
              "Firebase configuration is missing. Follow AUTH_SETUP.md and restart Expo."}
          </Text>
        )}
      </View>
    );
  return (
    <NavigationContainer>
      <ReminderSync uid={user?.uid || null} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Stack.Group navigationKey={user.uid}>
            <Stack.Screen name="MainTabs" component={MainTabNavigator} />
            <Stack.Screen name="Timeline" component={TimelineScreen} />
            <Stack.Screen name="Insights" component={InsightsScreen} />
          </Stack.Group>
        ) : (
          <Stack.Group navigationKey="guest">
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={AuthScreen} />
            <Stack.Screen name="Register" component={AuthScreen} />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
