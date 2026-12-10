import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import GlassCard from "../components/GlassCard";
import { COLORS, GRADIENTS } from "../constants/theme";
import { useAccountStorage } from "../utils/accountStorage";
import { buildInsights } from "../utils/insights";

function Metric({ label, value, color }) {
  return (
    <GlassCard style={s.metric} padding={14}>
      <Text style={[s.number, { color }]}>{value}</Text>
      <Text style={s.small}>{label}</Text>
    </GlassCard>
  );
}
export default function InsightsScreen({ navigation }) {
  const storage = useAccountStorage();
  const memories = useSelector((state) => state.vault.records.memories);
  const capsules = useSelector((state) => state.vault.records.capsules);
  const [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0),
    [now, setNow] = useState(Date.now);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      setError("");
      setNow(Date.now());
      Promise.all([storage.getItem("memories"), storage.getItem("capsules")])
        .catch(() => {
          if (active)
            setError(
              "Unable to load insights. Check your connection and try again.",
            );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      const timer = setInterval(() => setNow(Date.now()), 1000);
      return () => {
        active = false;
        clearInterval(timer);
      };
    }, [storage, retry]),
  );
  const data = useMemo(
    () => buildInsights(memories || [], capsules || [], now),
    [memories, capsules, now],
  );
  const max = Math.max(1, ...data.months.map((m) => m.count));
  const refresh = () => setRetry((v) => v + 1);
  return (
    <LinearGradient colors={GRADIENTS.background} style={s.root}>
      <SafeAreaView style={s.root}>
        <View style={s.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => navigation.goBack()}
            hitSlop={12}
          >
            <Ionicons name="arrow-back" size={25} color={COLORS.text} />
          </Pressable>
          <View style={s.root}>
            <Text style={s.title}>Your Insights</Text>
            <Text style={s.small}>Every memory tells a story.</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Refresh insights"
            onPress={refresh}
          >
            <Ionicons name="refresh" size={24} color={COLORS.violetLight} />
          </Pressable>
        </View>
        {loading ? (
          <ActivityIndicator
            style={{ marginTop: 40 }}
            color={COLORS.violetLight}
          />
        ) : error ? (
          <View style={s.body}>
            <GlassCard>
              <Text style={s.text}>{error}</Text>
              <Pressable accessibilityRole="button" onPress={refresh}>
                <Text style={s.link}>Try again</Text>
              </Pressable>
            </GlassCard>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={s.body}
            refreshControl={
              <RefreshControl
                refreshing={loading}
                onRefresh={refresh}
                tintColor={COLORS.violetLight}
              />
            }
          >
            {!data.memories && !data.capsules && (
              <GlassCard>
                <Text style={s.heading}>Your story starts here</Text>
                <Text style={s.small}>
                  Create memories and capsules to see your insights grow.
                </Text>
              </GlassCard>
            )}
            <View style={s.grid}>
              <Metric
                label="Total memories"
                value={data.memories}
                color={COLORS.violetLight}
              />
              <Metric
                label="Time capsules"
                value={data.capsules}
                color={COLORS.magenta}
              />
              <Metric label="Locked" value={data.locked} color={COLORS.cyan} />
              <Metric
                label="Ready to open"
                value={data.available}
                color={COLORS.ready}
              />
              <Metric
                label="Opened"
                value={data.opened}
                color={COLORS.success}
              />
              <Metric
                label="Memories with photos"
                value={data.photos}
                color={COLORS.violetLight}
              />
            </View>
            <GlassCard>
              <Text style={s.heading}>Memory categories</Text>
              {data.categories.length ? (
                data.categories.map((c) => (
                  <View key={c.name} style={s.category}>
                    <View style={s.row}>
                      <Text style={[s.text, { flex: 1 }]}>{c.name}</Text>
                      <Text style={s.small}>
                        {c.count} ·{" "}
                        {Math.round((c.count / data.memories) * 100)}%
                      </Text>
                    </View>
                    <View style={s.track}>
                      <View
                        style={[
                          s.fill,
                          { width: `${(c.count / data.memories) * 100}%` },
                        ]}
                      />
                    </View>
                  </View>
                ))
              ) : (
                <Text style={s.small}>No memories yet.</Text>
              )}
            </GlassCard>
            <GlassCard>
              <Text style={s.heading}>Memory activity</Text>
              <Text style={s.small}>
                Last six calendar months · by memory date
              </Text>
              <View style={s.chart}>
                {data.months.map((m) => (
                  <View
                    key={m.key}
                    style={s.column}
                    accessible
                    accessibilityLabel={`${m.label} ${m.key.slice(0, 4)}: ${m.count} memories`}
                  >
                    <Text style={s.small}>{m.count}</Text>
                    <View style={s.barArea}>
                      <View
                        style={[s.bar, { height: (120 * m.count) / max }]}
                      />
                    </View>
                    <Text style={s.small}>{m.label}</Text>
                  </View>
                ))}
              </View>
            </GlassCard>
            <GlassCard>
              <Text style={s.heading}>Next capsule opening</Text>
              <Text style={s.text}>
                {data.nextOpening === null
                  ? "No upcoming capsules"
                  : new Date(data.nextOpening).toLocaleString()}
              </Text>
              <Text style={s.small}>
                Locked capsule contents remain hidden here.
              </Text>
            </GlassCard>
          </ScrollView>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}
const s = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 14, padding: 20 },
  title: { fontSize: 25, fontWeight: "800", color: COLORS.text },
  body: { paddingHorizontal: 20, paddingBottom: 32, gap: 14 },
  small: { fontSize: 13, color: COLORS.muted },
  text: { fontSize: 15, color: COLORS.textSecondary },
  heading: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 8,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metric: { width: "47%", flexGrow: 1 },
  number: { fontSize: 30, fontWeight: "800", marginBottom: 4 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  category: { gap: 7, marginTop: 12 },
  track: {
    height: 8,
    borderRadius: 5,
    backgroundColor: COLORS.surfaceStrong,
    overflow: "hidden",
  },
  fill: { height: 8, borderRadius: 5, backgroundColor: COLORS.violet },
  chart: { flexDirection: "row", marginTop: 16, gap: 4 },
  column: { flex: 1, alignItems: "center", gap: 5 },
  barArea: {
    height: 120,
    width: "100%",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  bar: {
    width: "65%",
    maxWidth: 28,
    borderRadius: 5,
    backgroundColor: COLORS.violet,
  },
  link: { color: COLORS.violetLight, fontWeight: "700", marginTop: 12 },
});
