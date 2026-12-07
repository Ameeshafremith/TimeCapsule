
import React, { useState, useCallback } from 'react';
import AuroraBackground from '../components/AuroraBackground';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

export default function MemoriesScreen({ navigation }) {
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
      Alert.alert('Error', 'Could not load your memories.');
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadMemories();
    }, [])
  );

  const editMemory = (memory) => {
    navigation.navigate('Create', {
      memoryToEdit: memory,
    });
  };

  const deleteMemory = (id) => {
    Alert.alert(
      'Delete Memory',
      'Are you sure you want to delete this memory?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedMemories = memories.filter(
                (memory) => memory.id !== id
              );

              await AsyncStorage.setItem(
                'memories',
                JSON.stringify(updatedMemories)
              );

              setMemories(updatedMemories);
            } catch (error) {
              Alert.alert('Error', 'Could not delete this memory.');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <AuroraBackground />
      <Text style={styles.heading}>My Memories</Text>

      <Text style={styles.subtitle}>
        All your precious moments in one place.
      </Text>

      <Text style={styles.count}>
        {memories.length} {memories.length === 1 ? 'Memory' : 'Memories'} Saved
      </Text>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {memories.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>⌛</Text>
            <Text style={styles.emptyTitle}>No Memories Yet</Text>
            <Text style={styles.emptyText}>
              Your special moments will appear here after you create them.
            </Text>
          </View>
        ) : (
          memories
            .slice()
            .reverse()
            .map((memory) => (
              <View style={styles.memoryCard} key={memory.id}>
                <View style={styles.cardHeader}>
                  <Text style={styles.category}>
                    {memory.category}
                  </Text>

                  <View style={styles.actions}>
                    <Pressable
                      onPress={() => editMemory(memory)}
                      style={styles.editButton}
                    >
                      <Text style={styles.editText}>Edit</Text>
                    </Pressable>

                    <Pressable
                      onPress={() => deleteMemory(memory.id)}
                    >
                      <Text style={styles.deleteText}>Delete</Text>
                    </Pressable>
                  </View>
                </View>

                <Text style={styles.memoryTitle}>
                  {memory.title}
                </Text>

                <Text style={styles.memoryDate}>
                  {memory.date}
                </Text>

                <Text style={styles.memoryStory}>
                  {memory.story}
                </Text>
              </View>
            ))
        )}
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
    fontSize: 15,
    marginTop: 10,
  },
  count: {
    color: '#B9A8FF',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 25,
    marginBottom: 15,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 75,
  },
  emptyIcon: {
    fontSize: 55,
    color: '#8B6BFF',
  },
  emptyTitle: {
    color: '#B9A8FF',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 20,
  },
  emptyText: {
    color: '#9A97B8',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
  },
  memoryCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    borderRadius: 15,
    padding: 18,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: {
    color: '#8B6BFF',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  editButton: {
    paddingVertical: 4,
  },
  editText: {
    color: '#B9A8FF',
    fontSize: 13,
    fontWeight: '600',
  },
  deleteText: {
    color: '#FF7A90',
    fontSize: 13,
    fontWeight: '600',
  },
  memoryTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 15,
  },
  memoryDate: {
    color: '#9A97B8',
    fontSize: 12,
    marginTop: 7,
  },
  memoryStory: {
    color: '#C4C0E0',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
  },
});
