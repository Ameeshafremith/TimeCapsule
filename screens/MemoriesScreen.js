import MemoryPhoto from '../components/MemoryPhoto';
import {auth} from '../services/firebase';
import {removePhoto} from '../services/mediaService';

import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useAccountStorage } from '../utils/accountStorage';
import { useFocusEffect } from '@react-navigation/native';

import ParallaxScrollView from '../components/ParallaxScrollView';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';

import {
  COLORS,
  GRADIENTS,
  FONTS,
  SPACING,
  RADII,
} from '../constants/theme';

import { LinearGradient } from 'expo-linear-gradient';
import { parseMemoryRecords, parseCapsuleRecordsForMemoryLinking } from '../utils/memoryStorage';

export default function MemoriesScreen({ navigation }) {
  const AsyncStorage = useAccountStorage();
  const [memories, setMemories] = useState([]);
  const [storageHealthy, setStorageHealthy] = useState(false);
  const operationLock = useRef(false);

  // Validate before displaying records. Invalid storage is left untouched.
  const loadMemories = async () => {
    setStorageHealthy(false);
    try {
      const storedMemories = await AsyncStorage.getItem('memories');
      const parsedMemories = parseMemoryRecords(storedMemories);
      setMemories(parsedMemories);
      setStorageHealthy(true);
    } catch (error) {
      console.error('Error loading memories:', error);
      setStorageHealthy(false);
      Alert.alert(
        'Memory Storage Needs Attention',
        'Memories could not be loaded or validated. Check your connection and account permissions, then retry. No records were changed.'
      );
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadMemories();
    }, [])
  );

  // Preserve existing edit navigation.
  const editMemory = (memory) => {
    navigation.navigate('Create', {
      memoryToEdit: memory,
    });
  };

  // Delete the memory and its capsule references together, only after both
  // stored lists have passed validation. This prevents orphaned references.
  const deleteMemory = (id) => {
    if (!storageHealthy || operationLock.current) return;
    Alert.alert(
      'Delete Memory',
      'Are you sure you want to delete this memory? It will also be unlinked from any time capsules.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (operationLock.current) return;
            operationLock.current = true;
            const uid=auth?.currentUser?.uid;
            try {
              const [storedMemories, storedCapsules] = await Promise.all([
                AsyncStorage.getItem('memories'),
                AsyncStorage.getItem('capsules'),
              ]);
              const currentMemories = parseMemoryRecords(storedMemories);
              const currentCapsules = parseCapsuleRecordsForMemoryLinking(storedCapsules);

              if (!currentMemories.some((memory) => memory.id === id)) {
                throw new Error('The selected memory no longer exists.');
              }

              const updatedMemories = currentMemories.filter((memory) => memory.id !== id);
              const updatedCapsules = currentCapsules.map((capsule) => ({
                ...capsule,
                memoryIds: Array.isArray(capsule.memoryIds)
                  ? [...new Set(capsule.memoryIds.filter((memoryId) => memoryId !== id))]
                  : [],
              }));

              await AsyncStorage.multiSet([
                ['memories', JSON.stringify(updatedMemories)],
                ['capsules', JSON.stringify(updatedCapsules)],
              ]);
              setMemories(updatedMemories);
              try { await removePhoto(uid,currentMemories.find(m=>m.id===id)?.photo); } catch(e) { console.warn("Photo cleanup pending",e.code); Alert.alert("Photo cleanup pending","Memory deleted, but cloud photo cleanup failed."); }
              Alert.alert('Memory Deleted', 'The memory and its capsule links were safely updated.');
            } catch (error) {
              console.error('Error deleting memory:', error);
              setStorageHealthy(false);
              Alert.alert(
                'Could Not Delete Memory',
                'The saved data could not be safely validated or updated. No further changes will be allowed from this screen.'
              );
            } finally {
              operationLock.current = false;
            }
          },
        },
      ]
    );
  };

  // Memory card.
  const renderMemoryCard = (memory) => (
    <GlassCard
      key={memory.id}
      style={styles.memoryCard}
      padding={18}
      intensity={45}
    >
      {/* Card header */}
      <View style={styles.cardHeader}>
        <View style={styles.categoryBadge}>
          <Ionicons
            name="pricetag-outline"
            size={12}
            color={COLORS.violetLight}
          />
          <Text style={styles.categoryText}>
            {memory.category || 'Memory'}
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={() => storageHealthy && !operationLock.current && editMemory(memory)}
            style={styles.editButton}
            accessibilityRole="button"
            accessibilityLabel={`Edit ${memory.title}`}
          >
            <Ionicons
              name="create-outline"
              size={16}
              color={COLORS.violetLight}
            />
            <Text style={styles.editText}>Edit</Text>
          </Pressable>

          <Pressable
            onPress={() => deleteMemory(memory.id)}
            disabled={!storageHealthy || operationLock.current}
            style={styles.deleteButton}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${memory.title}`}
          >
            <Ionicons
              name="trash-outline"
              size={16}
              color={COLORS.danger}
            />
            <Text style={styles.deleteText}>Delete</Text>
          </Pressable>
        </View>
      </View>

      {/* Memory title */}
      <Text style={styles.memoryTitle}>
        {memory.title}
      </Text>

      {/* Memory date */}
      <View style={styles.dateRow}>
        <Ionicons
          name="calendar-outline"
          size={14}
          color={COLORS.cyan}
        />
        <Text style={styles.memoryDate}>
          {memory.date}
        </Text>
      </View>

      {/* Memory story */}
      <Text style={styles.memoryStory}>
        {memory.story}
      </Text>

      <MemoryPhoto photo={memory.photo}/>
      {/* Bottom decorative divider */}
      <LinearGradient
        colors={[
          'rgba(139,107,255,0.0)',
          'rgba(139,107,255,0.45)',
          'rgba(230,79,208,0.0)',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.cardDivider}
      />
    </GlassCard>
  );

  return (
    <ParallaxScrollView>

      {/* Page heading */}
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.eyebrow}>
            YOUR PERSONAL COLLECTION
          </Text>

          <Text style={styles.heading}>
            My Memories
          </Text>

          <Text style={styles.subtitle}>
            Every moment has a story worth keeping.
          </Text>
        </View>

        <LinearGradient
          colors={GRADIENTS.action}
          style={styles.headerIcon}
        >
          <Ionicons
            name="heart"
            size={25}
            color={COLORS.white}
          />
        </LinearGradient>
      </View>

      {/* Memory count */}
      <GlassCard style={styles.countCard} padding={17}>
        <View style={styles.countContent}>
          <View style={styles.countIcon}>
            <Ionicons
              name="albums-outline"
              size={23}
              color={COLORS.violetLight}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.countNumber}>
              {memories.length}
            </Text>

            <Text style={styles.countLabel}>
              {memories.length === 1
                ? 'Beautiful moment saved'
                : 'Beautiful moments saved'}
            </Text>
          </View>

          <Ionicons
            name="sparkles"
            size={21}
            color={COLORS.cyan}
          />
        </View>
      </GlassCard>

      {/* Section heading */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>
            Your Collection
          </Text>

          <Text style={styles.sectionSubtitle}>
            Revisit the moments that matter.
          </Text>
        </View>

        <View style={styles.collectionBadge}>
          <Text style={styles.collectionBadgeText}>
            {memories.length} {memories.length === 1 ? 'ITEM' : 'ITEMS'}
          </Text>
        </View>
      </View>

      {/* Memory list */}
      {!storageHealthy ? (
        <GlassCard style={styles.emptyCard} padding={24}>
          <Ionicons name="shield-checkmark-outline" size={38} color={COLORS.danger} />
          <Text style={styles.emptyTitle}>Your memories are protected</Text>
          <Text style={styles.emptyText}>Records could not be loaded safely. Changes are blocked until loading succeeds.</Text>
          <GradientButton title="Retry loading" variant="ghost" onPress={loadMemories} />
        </GlassCard>
      ) : memories.length === 0 ? (
        <GlassCard style={styles.emptyCard} padding={26}>
          <LinearGradient
            colors={GRADIENTS.actionSoft}
            style={styles.emptyIconContainer}
          >
            <Ionicons
              name="hourglass-outline"
              size={43}
              color={COLORS.violetLight}
            />
          </LinearGradient>

          <Text style={styles.emptyTitle}>
            Your story starts here
          </Text>

          <Text style={styles.emptyText}>
            You haven't saved any memories yet. Capture your first
            special moment and keep it safe in your personal collection.
          </Text>

          <GradientButton
            title="Create Your First Memory"
            icon="add-circle-outline"
            onPress={() => navigation.navigate('Create')}
            style={styles.emptyButton}
          />
        </GlassCard>
      ) : (
        memories
          .slice()
          .reverse()
          .map(renderMemoryCard)
      )}

    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 25,
  },

  headerText: {
    flex: 1,
    paddingRight: 12,
  },

  eyebrow: {
    color: COLORS.violetLight,
    fontSize: FONTS.caption,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 7,
  },

  heading: {
    color: COLORS.white,
    fontSize: FONTS.display,
    fontWeight: '800',
    letterSpacing: -0.8,
  },

  subtitle: {
    color: COLORS.textSecondary,
    fontSize: FONTS.body,
    marginTop: 8,
    lineHeight: 22,
  },

  headerIcon: {
    width: 54,
    height: 54,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },

  countCard: {
    marginBottom: 30,
    borderColor: 'rgba(185,168,255,0.3)',
  },

  countContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  countIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: 'rgba(139,107,255,0.17)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  countNumber: {
    color: COLORS.white,
    fontSize: 25,
    fontWeight: '800',
  },

  countLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    marginTop: 2,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 17,
  },

  sectionTitle: {
    color: COLORS.white,
    fontSize: FONTS.title + 2,
    fontWeight: '800',
  },

  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: FONTS.small,
    marginTop: 5,
  },

  collectionBadge: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(139,107,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(185,168,255,0.25)',
  },

  collectionBadgeText: {
    color: COLORS.violetLight,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },

  memoryCard: {
    marginBottom: 17,
    borderColor: 'rgba(185,168,255,0.22)',
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },

  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(139,107,255,0.17)',
    borderWidth: 1,
    borderColor: 'rgba(185,168,255,0.25)',
  },

  categoryText: {
    color: COLORS.violetLight,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: 'rgba(139,107,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(185,168,255,0.2)',
  },

  editText: {
    color: COLORS.violetLight,
    fontSize: 12,
    fontWeight: '700',
  },

  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: 'rgba(255,122,144,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(255,122,144,0.2)',
  },

  deleteText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '700',
  },

  memoryTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 19,
    lineHeight: 27,
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 10,
  },

  memoryDate: {
    color: COLORS.muted,
    fontSize: FONTS.small,
    fontWeight: '600',
  },

  memoryStory: {
    color: COLORS.textSecondary,
    fontSize: FONTS.body,
    lineHeight: 24,
    marginTop: 15,
  },

  cardDivider: {
    height: 1,
    marginTop: 19,
    opacity: 0.8,
  },

  emptyCard: {
    alignItems: 'center',
    paddingVertical: 35,
    borderColor: 'rgba(185,168,255,0.25)',
  },

  emptyIconContainer: {
    width: 86,
    height: 86,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(185,168,255,0.25)',
  },

  emptyTitle: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: '800',
    marginTop: 23,
    textAlign: 'center',
  },

  emptyText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.body,
    lineHeight: 24,
    textAlign: 'center',
    marginTop: 12,
  },

  emptyButton: {
    width: '100%',
    marginTop: 25,
  },

});
