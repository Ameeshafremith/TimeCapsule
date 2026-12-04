
import React, { useState, useCallback } from 'react';

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';

import {
  COLORS,
  GRADIENTS,
  RADII,
} from '../constants/theme';

export default function HomeScreen({ navigation }) {
  const [memories, setMemories] = useState([]);
  const [capsules, setCapsules] = useState([]);

  const loadData = async () => {
    try {
      const storedMemories = await AsyncStorage.getItem('memories');
      const storedCapsules = await AsyncStorage.getItem('capsules');

      const parsedMemories = storedMemories
        ? JSON.parse(storedMemories)
        : [];

      const parsedCapsules = storedCapsules
        ? JSON.parse(storedCapsules)
        : [];

      setMemories(
        Array.isArray(parsedMemories) ? parsedMemories : []
      );

      setCapsules(
        Array.isArray(parsedCapsules) ? parsedCapsules : []
      );
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const formatDate = (dateValue) => {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return 'Date unavailable';
    }

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  };

  const recentMemories = [...memories].reverse().slice(0, 3);

  const currentTime = Date.now();

  const lockedCapsules = capsules.filter(
    (capsule) =>
      new Date(capsule.openingDate).getTime() > currentTime
  );

  const upcomingCapsules = [...lockedCapsules]
    .filter((capsule) =>
      !Number.isNaN(new Date(capsule.openingDate).getTime())
    )
    .sort(
      (a, b) =>
        new Date(a.openingDate) - new Date(b.openingDate)
    );

  const nextCapsule = upcomingCapsules[0];

  const readyCapsules = capsules.length - lockedCapsules.length;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.background}
      />

      <LinearGradient
        colors={GRADIENTS.background}
        style={StyleSheet.absoluteFill}
      />

      {/* Background glow decorations */}
      <View style={styles.glowViolet} />
      <View style={styles.glowBlue} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>
              WELCOME BACK
            </Text>

            <Text style={styles.heading}>
              Your Memories
              <Text style={styles.sparkle}> ✨</Text>
            </Text>

            <Text style={styles.headerSubtitle}>
              Your journey through time starts here.
            </Text>
          </View>

          <LinearGradient
            colors={GRADIENTS.gold}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>T</Text>
          </LinearGradient>
        </View>

        {/* Hero section */}
        <LinearGradient
          colors={['#352C68', '#202B52', '#17243F']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroGlow} />

          <View style={styles.heroContent}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>
                ✦ YOUR PERSONAL TIME CAPSULE
              </Text>
            </View>

            <Text style={styles.heroTitle}>
              Preserve today.
              {'\n'}
              <Text style={styles.heroGold}>
                Discover tomorrow.
              </Text>
            </Text>

            <Text style={styles.heroDescription}>
              Capture your beautiful moments and keep
              them safe for the future.
            </Text>

            <GradientButton
              title="+  Create a Memory"
              onPress={() => navigation.navigate('Create')}
              style={styles.heroButton}
            />

            <Text style={styles.heroFooter}>
              Every moment deserves to be remembered.
            </Text>
          </View>

          <Text style={styles.heroDecoration}>✧</Text>
        </LinearGradient>

        {/* Statistics */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Your Overview
            </Text>
            <Text style={styles.sectionSubtitle}>
              A little look at your journey
            </Text>
          </View>

          <Text style={styles.sectionDecoration}>✦</Text>
        </View>

        <View style={styles.statsGrid}>
          <GlassCard style={styles.statCard}>
            <View style={[styles.statIcon, styles.goldIcon]}>
              <Text style={styles.statEmoji}>♡</Text>
            </View>

            <Text style={styles.goldNumber}>
              {memories.length}
            </Text>

            <Text style={styles.statLabel}>
              Total Memories
            </Text>
          </GlassCard>

          <GlassCard style={styles.statCard}>
            <View style={[styles.statIcon, styles.violetIcon]}>
              <Text style={styles.statEmoji}>◷</Text>
            </View>

            <Text style={styles.violetNumber}>
              {capsules.length}
            </Text>

            <Text style={styles.statLabel}>
              Total Capsules
            </Text>
          </GlassCard>

          <GlassCard style={styles.statCard}>
            <View style={[styles.statIcon, styles.blueIcon]}>
              <Text style={styles.statEmoji}>♧</Text>
            </View>

            <Text style={styles.blueNumber}>
              {lockedCapsules.length}
            </Text>

            <Text style={styles.statLabel}>
              Locked Capsules
            </Text>
          </GlassCard>

          <GlassCard style={styles.statCard}>
            <View style={[styles.statIcon, styles.cyanIcon]}>
              <Text style={styles.statEmoji}>✧</Text>
            </View>

            <Text style={styles.cyanNumber}>
              {readyCapsules}
            </Text>

            <Text style={styles.statLabel}>
              Ready to Open
            </Text>
          </GlassCard>
        </View>

        {/* Upcoming capsule */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Upcoming Time Capsule
            </Text>
            <Text style={styles.sectionSubtitle}>
              Messages waiting for the future
            </Text>
          </View>
        </View>

        {nextCapsule ? (
          <GlassCard style={styles.upcomingCard}>
            <View style={styles.upcomingRow}>
              <LinearGradient
                colors={['#9275FF', '#5B4CA9']}
                style={styles.capsuleIcon}
              >
                <Text style={styles.capsuleEmoji}>⌛</Text>
              </LinearGradient>

              <View style={styles.upcomingDetails}>
                <Text style={styles.upcomingTitle}>
                  {nextCapsule.title}
                </Text>

                <Text style={styles.upcomingDate}>
                  Opens on {formatDate(nextCapsule.openingDate)}
                </Text>

                <View style={styles.lockedBadge}>
                  <Text style={styles.lockedText}>
                    🔒 Waiting for its opening date
                  </Text>
                </View>
              </View>
            </View>

            <Pressable
              style={styles.viewCapsuleButton}
              onPress={() => navigation.navigate('Capsules')}
            >
              <Text style={styles.viewCapsuleText}>
                View Capsule  →
              </Text>
            </Pressable>
          </GlassCard>
        ) : (
          <GlassCard style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>⌛</Text>

            <Text style={styles.emptyTitle}>
              No Upcoming Capsules
            </Text>

            <Text style={styles.emptyText}>
              Send a message to your future self.
              Your next chapter starts today.
            </Text>

            <GradientButton
              title="Create a Capsule"
              variant="primary"
              onPress={() => navigation.navigate('Capsules')}
              style={styles.emptyButton}
            />
          </GlassCard>
        )}

        {/* Recent memories */}
        <View style={styles.recentHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Recent Memories
            </Text>
            <Text style={styles.sectionSubtitle}>
              Moments you have captured
            </Text>
          </View>

          <Pressable
            onPress={() => navigation.navigate('Memories')}
            style={styles.seeAllButton}
          >
            <Text style={styles.seeAll}>
              See All →
            </Text>
          </Pressable>
        </View>

        {recentMemories.length === 0 ? (
          <GlassCard style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>♡</Text>

            <Text style={styles.emptyTitle}>
              Your Story Starts Here
            </Text>

            <Text style={styles.emptyText}>
              Your precious memories will appear here
              once you start saving them.
            </Text>
          </GlassCard>
        ) : (
          recentMemories.map((memory, index) => (
            <GlassCard
              style={styles.memoryCard}
              key={memory.id}
            >
              <View style={styles.memoryCardHeader}>
                <View style={styles.memoryCategoryBadge}>
                  <Text style={styles.memoryCategory}>
                    {memory.category}
                  </Text>
                </View>

                <Text style={styles.memoryDate}>
                  {memory.date}
                </Text>
              </View>

              <Text style={styles.memoryTitle}>
                {memory.title}
              </Text>

              <Text
                style={styles.memoryStory}
                numberOfLines={2}
              >
                {memory.story}
              </Text>

              <View style={styles.memoryFooter}>
                <Text style={styles.memoryFooterText}>
                  A moment worth keeping
                </Text>
                <Text style={styles.memoryNumber}>
                  0{index + 1}
                </Text>
              </View>
            </GlassCard>
          ))
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerDecoration}>✦</Text>

          <Text style={styles.footerText}>
            Your memories. Your moments. Your future.
          </Text>

          <Text style={styles.footerSubtext}>
            MADE WITH LOVE, PRESERVED FOREVER
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 35,
  },

  glowViolet: {
    position: 'absolute',
    top: 100,
    right: -110,
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: 'rgba(112, 78, 255, 0.12)',
  },

  glowBlue: {
    position: 'absolute',
    top: 530,
    left: -130,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(45, 145, 255, 0.09)',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },

  welcomeText: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2.5,
  },

  heading: {
    color: COLORS.white,
    fontSize: 27,
    fontWeight: '800',
    marginTop: 8,
  },

  sparkle: {
    color: COLORS.gold,
  },

  headerSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 7,
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFE5A3',
  },

  avatarText: {
    color: COLORS.background,
    fontSize: 24,
    fontWeight: '900',
  },

  heroCard: {
    borderRadius: RADII.extraLarge,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(183, 165, 255, 0.38)',
    padding: 23,
    position: 'relative',
  },

  heroContent: {
    zIndex: 2,
  },

  heroGlow: {
    position: 'absolute',
    top: -75,
    right: -65,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(183, 165, 255, 0.12)',
  },

  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(231, 196, 119, 0.13)',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(231, 196, 119, 0.25)',
  },

  heroBadgeText: {
    color: COLORS.goldLight,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
  },

  heroTitle: {
    color: COLORS.white,
    fontSize: 29,
    fontWeight: '900',
    lineHeight: 39,
    marginTop: 24,
  },

  heroGold: {
    color: COLORS.gold,
  },

  heroDescription: {
    color: '#D0D3E3',
    fontSize: 13,
    lineHeight: 22,
    marginTop: 13,
    maxWidth: 270,
  },

  heroButton: {
    marginTop: 24,
    maxWidth: 230,
  },

  heroFooter: {
    color: '#B8B6D2',
    fontSize: 10,
    marginTop: 18,
    letterSpacing: 0.3,
  },

  heroDecoration: {
    position: 'absolute',
    right: 20,
    bottom: 25,
    color: 'rgba(255, 229, 163, 0.35)',
    fontSize: 70,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 32,
    marginBottom: 17,
  },

  sectionTitle: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: '800',
  },

  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },

  sectionDecoration: {
    color: COLORS.gold,
    fontSize: 23,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },

  statCard: {
    width: '47%',
    flexGrow: 1,
    padding: 15,
    minHeight: 145,
  },

  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },

  goldIcon: {
    backgroundColor: 'rgba(231, 196, 119, 0.16)',
  },

  violetIcon: {
    backgroundColor: 'rgba(146, 117, 255, 0.18)',
  },

  blueIcon: {
    backgroundColor: 'rgba(85, 185, 255, 0.16)',
  },

  cyanIcon: {
    backgroundColor: 'rgba(101, 227, 229, 0.15)',
  },

  statEmoji: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: 'bold',
  },

  goldNumber: {
    color: COLORS.gold,
    fontSize: 29,
    fontWeight: '900',
    marginTop: 12,
  },

  violetNumber: {
    color: COLORS.violetLight,
    fontSize: 29,
    fontWeight: '900',
    marginTop: 12,
  },

  blueNumber: {
    color: COLORS.blue,
    fontSize: 29,
    fontWeight: '900',
    marginTop: 12,
  },

  cyanNumber: {
    color: COLORS.cyan,
    fontSize: 29,
    fontWeight: '900',
    marginTop: 12,
  },

  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },

  upcomingCard: {
    padding: 17,
  },

  upcomingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  capsuleIcon: {
    width: 51,
    height: 51,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },

  capsuleEmoji: {
    fontSize: 25,
  },

  upcomingDetails: {
    flex: 1,
  },

  upcomingTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },

  upcomingDate: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 7,
  },

  lockedBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(231, 196, 119, 0.12)',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
    marginTop: 9,
  },

  lockedText: {
    color: COLORS.gold,
    fontSize: 9,
    fontWeight: '700',
  },

  viewCapsuleButton: {
    marginTop: 17,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceBorder,
  },

  viewCapsuleText: {
    color: COLORS.gold,
    fontSize: 12,
    fontWeight: '800',
  },

  emptyCard: {
    alignItems: 'center',
    padding: 25,
  },

  emptyEmoji: {
    color: COLORS.gold,
    fontSize: 39,
  },

  emptyTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 12,
    textAlign: 'center',
  },

  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 9,
  },

  emptyButton: {
    width: '100%',
    marginTop: 20,
  },

  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 32,
    marginBottom: 17,
  },

  seeAllButton: {
    paddingVertical: 9,
    paddingLeft: 10,
  },

  seeAll: {
    color: COLORS.gold,
    fontSize: 12,
    fontWeight: '800',
  },

  memoryCard: {
    padding: 17,
    marginBottom: 13,
  },

  memoryCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  memoryCategoryBadge: {
    backgroundColor: 'rgba(231, 196, 119, 0.13)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  memoryCategory: {
    color: COLORS.gold,
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  memoryDate: {
    color: COLORS.muted,
    fontSize: 10,
  },

  memoryTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 15,
  },

  memoryStory: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 20,
    marginTop: 8,
  },

  memoryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceBorder,
  },

  memoryFooterText: {
    color: COLORS.muted,
    fontSize: 10,
    fontStyle: 'italic',
  },

  memoryNumber: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: '800',
  },

  footer: {
    alignItems: 'center',
    marginTop: 32,
    paddingBottom: 10,
  },

  footerDecoration: {
    color: COLORS.gold,
    fontSize: 20,
  },

  footerText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 9,
  },

  footerSubtext: {
    color: COLORS.muted,
    fontSize: 8,
    letterSpacing: 2,
    marginTop: 8,
  },
});
