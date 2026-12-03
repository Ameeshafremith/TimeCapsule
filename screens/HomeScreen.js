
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

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

export default function HomeScreen({ navigation }) {
  const [memories, setMemories] = useState([]);

  const loadMemories = async () => {
    try {
      const storedMemories = await AsyncStorage.getItem('memories');

      if (storedMemories) {
        setMemories(JSON.parse(storedMemories));
      } else {
        setMemories([]);
      }
    } catch (error) {
      console.error('Error loading memories:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadMemories();
    }, [])
  );

  const recentMemories = [...memories]
    .reverse()
    .slice(0, 3);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#101827"
      />

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Welcome Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>WELCOME BACK</Text>
            <Text style={styles.heading}>Your Memories ✨</Text>
          </View>

          <View style={styles.avatar}>
            <Text style={styles.avatarText}>T</Text>
          </View>
        </View>

        <Text style={styles.description}>
          Every moment is a memory worth keeping.
          Continue your journey through time.
        </Text>

        {/* Hero Card */}
        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>YOUR PERSONAL TIME CAPSULE</Text>

          <Text style={styles.heroTitle}>
            Preserve today.{"\n"}Discover tomorrow.
          </Text>

          <Text style={styles.heroDescription}>
            Capture your special moments and keep them
            safe for the future.
          </Text>

          <Pressable
            style={styles.createButton}
            onPress={() => navigation.navigate('Create')}
          >
            <Text style={styles.createButtonText}>
              + Create a Memory
            </Text>
          </Pressable>
        </View>

        {/* Statistics */}
        <Text style={styles.sectionTitle}>Your Overview</Text>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {memories.length}
            </Text>
            <Text style={styles.statLabel}>Total Memories</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>⌛</Text>
            <Text style={styles.statLabel}>Time Capsules</Text>
            <Text style={styles.comingSoon}>Coming Soon</Text>
          </View>
        </View>

        {/* Recent Memories */}
        <View style={styles.recentHeader}>
          <Text style={styles.sectionTitle}>Recent Memories</Text>

          <Pressable
            onPress={() => navigation.navigate('Memories')}
          >
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        </View>

        {recentMemories.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>⌛</Text>

            <Text style={styles.emptyTitle}>
              No Memories Yet
            </Text>

            <Text style={styles.emptyText}>
              Start creating beautiful memories.
              Your saved moments will appear here.
            </Text>
          </View>
        ) : (
          recentMemories.map((memory) => (
            <View style={styles.memoryCard} key={memory.id}>
              <View style={styles.memoryCardHeader}>
                <Text style={styles.memoryCategory}>
                  {memory.category}
                </Text>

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
            </View>
          ))
        )}

        {/* Footer */}
        <Text style={styles.footer}>
          Your memories. Your moments. Your future.
        </Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101827',
    paddingHorizontal: 22,
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeText: {
    color: '#8491A3',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  heading: {
    color: '#E4C477',
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 7,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: '#C6A45C',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#101827',
    fontSize: 21,
    fontWeight: 'bold',
  },
  description: {
    color: '#B8C2D1',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 18,
    marginBottom: 22,
  },
  heroCard: {
    backgroundColor: '#172438',
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: '#34445A',
  },
  heroLabel: {
    color: '#C6A45C',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    lineHeight: 34,
    marginTop: 16,
  },
  heroDescription: {
    color: '#B8C2D1',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 12,
  },
  createButton: {
    backgroundColor: '#C6A45C',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 22,
  },
  createButtonText: {
    color: '#101827',
    fontSize: 14,
    fontWeight: 'bold',
  },
  sectionTitle: {
    color: '#E4C477',
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 28,
    marginBottom: 15,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#172438',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#263449',
  },
  statNumber: {
    color: '#E4C477',
    fontSize: 27,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#B8C2D1',
    fontSize: 12,
    marginTop: 7,
  },
  comingSoon: {
    color: '#8491A3',
    fontSize: 10,
    marginTop: 5,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seeAll: {
    color: '#C6A45C',
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 13,
  },
  emptyCard: {
    backgroundColor: '#172438',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#263449',
  },
  emptyIcon: {
    fontSize: 40,
    color: '#C6A45C',
  },
  emptyTitle: {
    color: '#E4C477',
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 12,
  },
  emptyText: {
    color: '#8491A3',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 8,
  },
  memoryCard: {
    backgroundColor: '#172438',
    borderRadius: 14,
    padding: 17,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#263449',
  },
  memoryCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  memoryCategory: {
    color: '#C6A45C',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  memoryDate: {
    color: '#8491A3',
    fontSize: 11,
  },
  memoryTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 12,
  },
  memoryStory: {
    color: '#B8C2D1',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },
  footer: {
    color: '#8491A3',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 30,
    marginBottom: 25,
  },
});
