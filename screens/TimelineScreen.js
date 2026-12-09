import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  SectionList,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import GlassCard from "../components/GlassCard";
import { COLORS, GRADIENTS } from "../constants/theme";
import { useAccountStorage } from "../utils/accountStorage";
import { parseMemoryRecords } from "../utils/memoryStorage";
import { parseCapsules } from "../utils/capsuleLifecycle";
import { buildTimeline, groupTimeline, MONTHS } from "../utils/timeline";
const labels = {
  memory: "Memory",
  opened: "Capsule opened",
  scheduled: "Scheduled opening",
};
const colors = {
  memory: COLORS.violetLight,
  opened: COLORS.success,
  scheduled: COLORS.cyan,
};
function Chips({ items, value, onChange }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.chips}
    >
      {items.map(([key, label]) => (
        <Pressable
          key={key}
          accessibilityRole="button"
          accessibilityState={{ selected: value === key }}
          onPress={() => onChange(key)}
          style={[s.chip, value === key && s.selected]}
        >
          <Text style={[s.small, value === key && { color: COLORS.text }]}>
            {label}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
export default function TimelineScreen({ navigation }) {
  const storage = useAccountStorage();
  const [events, setEvents] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0);
  const [year, setYear] = useState("all"),
    [month, setMonth] = useState("all"),
    [kind, setKind] = useState("all"),
    [oldest, setOldest] = useState(false),
    [expanded, setExpanded] = useState(null);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      setError("");
      setEvents([]);
      setExpanded(null);
      (async () => {
        try {
          const [m, c] = await Promise.all([
            storage.getItem("memories"),
            storage.getItem("capsules"),
          ]);
          if (active)
            setEvents(buildTimeline(parseMemoryRecords(m), parseCapsules(c)));
        } catch (e) {
          if (active)
            setError(
              e.code === "permission-denied"
                ? "Access to your vault was denied."
                : "Unable to load your timeline. Check your connection and try again.",
            );
        } finally {
          if (active) setLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }, [storage, retry]),
  );
  const years = useMemo(
    () =>
      [...new Set(events.map((e) => e.day?.slice(0, 4)).filter(Boolean))]
        .sort()
        .reverse(),
    [events],
  );
  const sections = useMemo(
    () => groupTimeline(events, { year, month, kind, oldest }),
    [events, year, month, kind, oldest],
  );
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
          <View style={{ flex: 1 }}>
            <Text style={s.title}>Memory Timeline</Text>
            <Text style={s.small}>Your journey through time</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Refresh timeline"
            onPress={() => setRetry((v) => v + 1)}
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
              <Pressable onPress={() => setRetry((v) => v + 1)}>
                <Text style={s.link}>Try again</Text>
              </Pressable>
            </GlassCard>
          </View>
        ) : (
          <SectionList
            sections={sections}
            keyExtractor={(item) => item.key}
            stickySectionHeadersEnabled={false}
            contentContainerStyle={s.body}
            ListHeaderComponent={
              <View>
                <GlassCard padding={14}>
                  <Text style={s.text}>{events.length} timeline events</Text>
                  <Text style={s.small}>Filter by event type and date</Text>
                  <Chips
                    items={[
                      ["all", "All"],
                      ["memory", "Memories"],
                      ["opened", "Opened"],
                      ["scheduled", "Scheduled"],
                    ]}
                    value={kind}
                    onChange={setKind}
                  />
                  <Chips
                    items={[["all", "All years"], ...years.map((y) => [y, y])]}
                    value={year}
                    onChange={(y) => {
                      setYear(y);
                      setMonth("all");
                    }}
                  />
                  <Chips
                    items={[
                      ["all", "All months"],
                      ...MONTHS.map((m, i) => [
                        String(i + 1).padStart(2, "0"),
                        m,
                      ]),
                    ]}
                    value={month}
                    onChange={setMonth}
                  />
                  <View style={s.actions}>
                    <Pressable onPress={() => setOldest((v) => !v)}>
                      <Text style={s.link}>
                        {oldest ? "Oldest first ↑" : "Newest first ↓"}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        setYear("all");
                        setMonth("all");
                        setKind("all");
                        setOldest(false);
                      }}
                    >
                      <Text style={s.link}>Reset filters</Text>
                    </Pressable>
                  </View>
                </GlassCard>
              </View>
            }
            ListEmptyComponent={
              <Text style={[s.small, { marginTop: 24, textAlign: "center" }]}>
                {events.length
                  ? "No events match these filters."
                  : "Your timeline is empty. Create a memory to begin."}
              </Text>
            }
            renderSectionHeader={({ section }) => (
              <Text style={s.section}>{section.title}</Text>
            )}
            renderItem={({ item }) => (
              <View style={s.event}>
                <View style={s.rail}>
                  <View
                    style={[s.dot, { backgroundColor: colors[item.kind] }]}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: expanded === item.key }}
                    onPress={() =>
                      setExpanded((v) => (v === item.key ? null : item.key))
                    }
                  >
                    <GlassCard padding={14}>
                      <Text style={[s.small, { color: colors[item.kind] }]}>
                        {labels[item.kind]} · {item.day || "Date unavailable"}
                      </Text>
                      <Text style={s.eventTitle}>{item.title}</Text>
                      {item.category ? (
                        <Text style={s.small}>{item.category}</Text>
                      ) : null}
                      <Text
                        style={s.text}
                        numberOfLines={expanded === item.key ? undefined : 2}
                      >
                        {item.detail}
                      </Text>
                      <Text style={s.link}>
                        {expanded === item.key ? "Show less" : "Read more"}
                      </Text>
                    </GlassCard>
                  </Pressable>
                </View>
              </View>
            )}
          />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}
const s = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 14, padding: 20 },
  title: { color: COLORS.text, fontSize: 25, fontWeight: "800" },
  small: { color: COLORS.muted, fontSize: 13 },
  body: { paddingHorizontal: 20, paddingBottom: 30 },
  text: { color: COLORS.textSecondary, fontSize: 15, marginTop: 5 },
  chips: { gap: 8, paddingVertical: 7 },
  chip: {
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  selected: {
    backgroundColor: COLORS.surfaceStrong,
    borderColor: COLORS.violet,
  },
  actions: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  link: {
    color: COLORS.violetLight,
    fontWeight: "600",
    marginTop: 10,
    fontSize: 13,
  },
  section: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "700",
    marginTop: 24,
    marginBottom: 12,
  },
  event: { flexDirection: "row", gap: 12, marginBottom: 12 },
  rail: {
    width: 12,
    alignItems: "center",
    borderLeftWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 19 },
  eventTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "700",
    marginTop: 6,
  },
});
