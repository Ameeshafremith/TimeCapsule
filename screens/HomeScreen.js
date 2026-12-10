import React, { useState, useCallback } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAccountStorage } from "../utils/accountStorage";
import { useFocusEffect } from "@react-navigation/native";

import ParallaxScrollView from "../components/ParallaxScrollView";
import GlassCard from "../components/GlassCard";
import GradientButton from "../components/GradientButton";
import { COLORS, GRADIENTS, FONTS } from "../constants/theme";
import { getCapsuleStatus, parseCapsules } from "../utils/capsuleLifecycle";
import { LinearGradient } from "expo-linear-gradient";

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${d}/${m}/${date.getFullYear()}`;
};

function StatCard({ icon, value, label, color }) {
  return (
    <GlassCard style={styles.statCard} padding={16}>
      <View style={[styles.statIcon, { backgroundColor: `${color}26` }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={[styles.statNumber, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </GlassCard>
  );
}

function SectionHeader({ title, subtitle, action, onAction }) {
  return (
    <View style={styles.sectionHeader}>
      <View>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionSubtitle}>{subtitle}</Text>
      </View>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <Text style={styles.seeAll}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const AsyncStorage = useAccountStorage();
  const [memories, setMemories] = useState([]);
  const [capsules, setCapsules] = useState([]);
  const [now, setNow] = useState(Date.now());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retry, setRetry] = useState(0);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setNow(Date.now());
      const timer = setInterval(() => setNow(Date.now()), 1000);
      setLoading(true);
      setError(null);
      Promise.all([
        AsyncStorage.getItem("memories"),
        AsyncStorage.getItem("capsules"),
      ])
        .then(([m, c]) => {
          const pm = m ? JSON.parse(m) : [];
          const pc = parseCapsules(c);
          if (!Array.isArray(pm)) throw new Error("Invalid memory list");
          if (active) {
            setMemories(pm);
            setCapsules(pc);
          }
        })
        .catch(() => {
          if (active)
            setError(
              "Unable to load your vault. Check your connection and retry.",
            );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
        clearInterval(timer);
      };
    }, [AsyncStorage, retry]),
  );

  const locked = capsules.filter((c) => getCapsuleStatus(c, now) === "locked");
  const ready = capsules.filter(
    (c) => getCapsuleStatus(c, now) === "available",
  ).length;
  const opened = capsules.filter(
    (c) => getCapsuleStatus(c, now) === "opened",
  ).length;
  const next = [...locked]
    .filter((c) => !Number.isNaN(new Date(c.openingDate).getTime()))
    .sort((a, b) => new Date(a.openingDate) - new Date(b.openingDate))[0];
  const recent = [...memories].reverse().slice(0, 3);

  return (
    <ParallaxScrollView>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>WELCOME BACK</Text>
          <Text style={styles.heading}>Your Memories</Text>
        </View>
        <Pressable
          onPress={() => navigation.navigate("Profile")}
          accessibilityLabel="Open profile"
        >
          <LinearGradient colors={GRADIENTS.action} style={styles.avatar}>
            <Ionicons name="person" size={22} color="#fff" />
          </LinearGradient>
        </Pressable>
      </View>

      {/* Hero */}
      <GlassCard style={styles.hero} padding={22} intensity={50}>
        <View style={styles.heroBadge}>
          <Ionicons name="sparkles" size={12} color={COLORS.violetLight} />
          <Text style={styles.heroBadgeText}>YOUR PERSONAL TIME CAPSULE</Text>
        </View>
        <Text style={styles.heroTitle}>Preserve today.</Text>
        <Text style={[styles.heroTitle, styles.heroAccent]}>
          Discover tomorrow.
        </Text>
        <Text style={styles.heroText}>
          Lock a moment away and open it when the time is right.
        </Text>
        <GradientButton
          title="Create a Memory"
          icon="add-circle-outline"
          onPress={() => navigation.navigate("Create")}
          style={styles.heroButton}
        />
      </GlassCard>

      {/* Overview */}
      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.navigate("Timeline")}
        style={{ marginBottom: 10, marginTop: 10 }}
      >
        <GlassCard padding={18}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Ionicons
              name="time-outline"
              size={28}
              color={COLORS.violetLight}
            />
            <View style={{ flex: 1 }}>
              <Text
                style={{ color: COLORS.text, fontSize: 18, fontWeight: "700" }}
              >
                Memory Timeline
              </Text>
              <Text style={{ color: COLORS.muted, marginTop: 4 }}>
                Explore your journey by date
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={COLORS.violetLight}
            />
          </View>
        </GlassCard>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.navigate("Insights")}
        style={{ marginBottom: 10 }}
      >
        <GlassCard padding={18}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Ionicons
              name="stats-chart-outline"
              size={28}
              color={COLORS.violetLight}
            />
            <View style={{ flex: 1 }}>
              <Text
                style={{ color: COLORS.text, fontSize: 18, fontWeight: "700" }}
              >
                Your Insights
              </Text>
              <Text style={{ color: COLORS.muted, marginTop: 4 }}>
                Discover patterns in your memories
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={COLORS.violetLight}
            />
          </View>
        </GlassCard>
      </Pressable>
      {loading || error ? (
        <GlassCard padding={18}>
          <Text style={styles.cardTitle}>
            {loading ? "Loading your vault…" : error}
          </Text>
          {!loading && (
            <GradientButton
              title="Retry"
              onPress={() => setRetry((n) => n + 1)}
              style={{ marginTop: 12 }}
            />
          )}
        </GlassCard>
      ) : (
        <>
          <SectionHeader
            title="Your Overview"
            subtitle="A look at your journey"
          />
          <View style={styles.statsGrid}>
            <StatCard
              icon="heart"
              value={memories.length}
              label="Memories"
              color={COLORS.magenta}
            />
            <StatCard
              icon="cube"
              value={capsules.length}
              label="Capsules"
              color={COLORS.violetLight}
            />
            <StatCard
              icon="lock-closed"
              value={locked.length}
              label="Locked"
              color={COLORS.cyan}
            />
            <StatCard
              icon="gift"
              value={ready}
              label="Ready to open"
              color={COLORS.ready}
            />
            <StatCard
              icon="lock-open"
              value={opened}
              label="Opened"
              color={COLORS.success}
            />
          </View>

          {/* Next capsule */}
          <SectionHeader
            title="Next to Unlock"
            subtitle="Messages waiting for the future"
          />
          {next ? (
            <GlassCard padding={18}>
              <View style={styles.row}>
                <LinearGradient
                  colors={GRADIENTS.action}
                  style={styles.capsuleIcon}
                >
                  <Ionicons name="hourglass" size={24} color="#fff" />
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>Locked time capsule</Text>
                  <Text style={styles.cardMeta}>
                    Opens on {formatDate(next.openingDate)}
                  </Text>
                </View>
                <View style={styles.lockedChip}>
                  <Ionicons
                    name="lock-closed"
                    size={12}
                    color={COLORS.textSecondary}
                  />
                  <Text style={styles.lockedText}>Locked</Text>
                </View>
              </View>
              <GradientButton
                title="View Capsules"
                variant="ghost"
                onPress={() => navigation.navigate("Capsules")}
                style={{ marginTop: 16 }}
              />
            </GlassCard>
          ) : (
            <GlassCard padding={24} style={styles.empty}>
              <Ionicons
                name="hourglass-outline"
                size={40}
                color={COLORS.violetLight}
              />
              <Text style={styles.emptyTitle}>No upcoming capsules</Text>
              <Text style={styles.emptyText}>
                Send a message to your future self. Your next chapter starts
                today.
              </Text>
              <GradientButton
                title="Create a Capsule"
                onPress={() => navigation.navigate("Capsules")}
                style={{ width: "100%", marginTop: 18 }}
              />
            </GlassCard>
          )}

          {/* Recent memories */}
          <SectionHeader
            title="Recent Memories"
            subtitle="Moments you have captured"
            action="See all"
            onAction={() => navigation.navigate("Memories")}
          />
          {recent.length === 0 ? (
            <GlassCard padding={24} style={styles.empty}>
              <Ionicons name="heart-outline" size={40} color={COLORS.magenta} />
              <Text style={styles.emptyTitle}>Your story starts here</Text>
              <Text style={styles.emptyText}>
                Your memories will appear here once you start saving them.
              </Text>
            </GlassCard>
          ) : (
            recent.map((memory) => (
              <GlassCard key={memory.id} style={styles.memoryCard} padding={18}>
                <View style={styles.memoryTop}>
                  <View style={styles.categoryChip}>
                    <Text style={styles.categoryText}>{memory.category}</Text>
                  </View>
                  <Text style={styles.cardMeta}>{memory.date}</Text>
                </View>
                <Text style={styles.memoryTitle}>{memory.title}</Text>
                <Text style={styles.memoryStory} numberOfLines={2}>
                  {memory.story}
                </Text>
              </GlassCard>
            ))
          )}
        </>
      )}
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", marginBottom: 22 },
  eyebrow: {
    color: COLORS.violetLight,
    fontSize: FONTS.caption,
    fontWeight: "800",
    letterSpacing: 2.5,
  },
  heading: {
    color: COLORS.white,
    fontSize: FONTS.heading + 2,
    fontWeight: "800",
    marginTop: 4,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.4)",
  },

  hero: { borderColor: "rgba(185,168,255,0.35)" },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginBottom: 18,
    backgroundColor: "rgba(139,107,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(185,168,255,0.35)",
  },
  heroBadgeText: {
    color: COLORS.violetLight,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
  },
  heroTitle: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: "900",
    lineHeight: 38,
  },
  heroAccent: { color: COLORS.violetLight },
  heroText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.body,
    lineHeight: 23,
    marginTop: 12,
  },
  heroButton: { marginTop: 22 },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 30,
    marginBottom: 14,
  },
  sectionTitle: {
    color: COLORS.white,
    fontSize: FONTS.title + 2,
    fontWeight: "800",
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: FONTS.caption + 1,
    marginTop: 3,
  },
  seeAll: {
    color: COLORS.violetLight,
    fontSize: FONTS.small,
    fontWeight: "800",
  },

  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  statCard: { width: "48%", flexGrow: 1 },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  statNumber: { fontSize: 30, fontWeight: "900", marginTop: 12 },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    marginTop: 2,
  },

  row: { flexDirection: "row", alignItems: "center" },
  capsuleIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  cardTitle: {
    color: COLORS.white,
    fontSize: FONTS.body + 1,
    fontWeight: "800",
  },
  cardMeta: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption + 1,
    marginTop: 4,
  },
  lockedChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  lockedText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
    fontWeight: "700",
  },

  empty: { alignItems: "center" },
  emptyTitle: {
    color: COLORS.white,
    fontSize: FONTS.title,
    fontWeight: "800",
    marginTop: 12,
    textAlign: "center",
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small + 1,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 8,
  },

  memoryCard: { marginBottom: 12 },
  memoryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryChip: {
    backgroundColor: "rgba(139,107,255,0.2)",
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  categoryText: {
    color: COLORS.violetLight,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  memoryTitle: {
    color: COLORS.white,
    fontSize: FONTS.title,
    fontWeight: "800",
    marginTop: 14,
  },
  memoryStory: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small + 1,
    lineHeight: 21,
    marginTop: 6,
  },
});
