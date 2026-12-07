
import React, { useState, useCallback } from 'react';
import AuroraBackground from '../components/AuroraBackground';

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
  StatusBar,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

export default function ProfileScreen() {
  const [name, setName] = useState('TimeCapsule User');
  const [editingName, setEditingName] = useState('');
  const [memoriesCount, setMemoriesCount] = useState(0);
  const [capsulesCount, setCapsulesCount] = useState(0);

  const loadProfileData = async () => {
    try {
      const storedName = await AsyncStorage.getItem('profileName');
      const storedMemories = await AsyncStorage.getItem('memories');
      const storedCapsules = await AsyncStorage.getItem('capsules');

      if (storedName) {
        setName(storedName);
        setEditingName(storedName);
      } else {
        setEditingName('TimeCapsule User');
      }

      const memories = storedMemories
        ? JSON.parse(storedMemories)
        : [];

      const capsules = storedCapsules
        ? JSON.parse(storedCapsules)
        : [];

      setMemoriesCount(
        Array.isArray(memories) ? memories.length : 0
      );

      setCapsulesCount(
        Array.isArray(capsules) ? capsules.length : 0
      );
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProfileData();
    }, [])
  );

  const saveName = async () => {
    if (!editingName.trim()) {
      Alert.alert('Invalid Name', 'Please enter your name.');
      return;
    }

    try {
      const updatedName = editingName.trim();

      await AsyncStorage.setItem('profileName', updatedName);

      setName(updatedName);
      setEditingName(updatedName);

      Alert.alert(
        'Profile Updated!',
        'Your display name has been saved successfully.'
      );
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Could not update your profile.');
    }
  };

  const getInitial = () => {
    return name.trim().charAt(0).toUpperCase() || 'T';
  };

  return (
    <SafeAreaView style={styles.container}>
      <AuroraBackground />
      <StatusBar
        barStyle="light-content"
        backgroundColor="#070514"
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

        {/* Profile Header */}
        <Text style={styles.heading}>My Profile</Text>

        <Text style={styles.subtitle}>
          Manage your TimeCapsule profile.
        </Text>

        {/* Avatar */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {getInitial()}
            </Text>
          </View>

          <Text style={styles.profileName}>{name}</Text>

          <Text style={styles.profileDescription}>
            TimeCapsule Member ✨
          </Text>
        </View>

        {/* Edit Profile */}
        <Text style={styles.sectionTitle}>
          Personal Information
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>Display Name</Text>

          <TextInput
            style={styles.input}
            value={editingName}
            onChangeText={setEditingName}
            placeholder="Enter your name"
            placeholderTextColor="#9A97B8"
            maxLength={40}
          />

          <Pressable
            style={styles.saveButton}
            onPress={saveName}
          >
            <Text style={styles.saveButtonText}>
              Save Profile
            </Text>
          </Pressable>
        </View>

        {/* Statistics */}
        <Text style={styles.sectionTitle}>
          My Activity
        </Text>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>📸</Text>

            <Text style={styles.statNumber}>
              {memoriesCount}
            </Text>

            <Text style={styles.statLabel}>
              Memories
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statIcon}>⏳</Text>

            <Text style={styles.statNumber}>
              {capsulesCount}
            </Text>

            <Text style={styles.statLabel}>
              Capsules
            </Text>
          </View>
        </View>

        {/* About */}
        <Text style={styles.sectionTitle}>
          About TimeCapsule
        </Text>

        <View style={styles.card}>
          <Text style={styles.aboutTitle}>
            TimeCapsule ✨
          </Text>

          <Text style={styles.aboutText}>
            TimeCapsule helps you preserve special moments,
            create meaningful memories, and send messages
            to your future self.
          </Text>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>App Name</Text>
            <Text style={styles.infoValue}>TimeCapsule</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Version</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Platform</Text>
            <Text style={styles.infoValue}>Expo React Native</Text>
          </View>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          Made to preserve your precious moments ❤️
        </Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070514',
    paddingHorizontal: 22,
    paddingTop: 25,
  },
  heading: {
    color: '#B9A8FF',
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#C4C0E0',
    fontSize: 14,
    marginTop: 9,
  },
  profileHeader: {
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 15,
  },
  avatar: {
    width: 95,
    height: 95,
    borderRadius: 48,
    backgroundColor: '#7C5CFF',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#B9A8FF',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: 'bold',
  },
  profileName: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 15,
  },
  profileDescription: {
    color: '#8B6BFF',
    fontSize: 13,
    marginTop: 6,
  },
  sectionTitle: {
    color: '#B9A8FF',
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 13,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 15,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  label: {
    color: '#B9A8FF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  input: {
    backgroundColor: 'rgba(7,5,20,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    borderRadius: 10,
    padding: 14,
    color: '#FFFFFF',
    fontSize: 15,
  },
  saveButton: {
    backgroundColor: '#7C5CFF',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 15,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  statIcon: {
    fontSize: 25,
  },
  statNumber: {
    color: '#B9A8FF',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 9,
  },
  statLabel: {
    color: '#C4C0E0',
    fontSize: 13,
    marginTop: 5,
  },
  aboutTitle: {
    color: '#B9A8FF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  aboutText: {
    color: '#C4C0E0',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 10,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.14)',
    marginVertical: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  infoLabel: {
    color: '#9A97B8',
    fontSize: 13,
  },
  infoValue: {
    color: '#FFFFFF',
    fontSize: 13,
  },
  footer: {
    color: '#9A97B8',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 30,
    marginBottom: 25,
  },
});
