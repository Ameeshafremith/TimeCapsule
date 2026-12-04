
import React, { useState } from 'react';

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
  Modal,
} from 'react-native';

import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

export default function CapsulesScreen() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [openingDate, setOpeningDate] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [capsules, setCapsules] = useState([]);
  const [memories, setMemories] = useState([]);
  const [selectedMemoryIds, setSelectedMemoryIds] = useState([]);
  const [saving, setSaving] = useState(false);
  const [selectedCapsule, setSelectedCapsule] = useState(null);

  const loadData = async () => {
    try {
      const storedCapsules = await AsyncStorage.getItem('capsules');
      const storedMemories = await AsyncStorage.getItem('memories');

      const parsedCapsules = storedCapsules
        ? JSON.parse(storedCapsules)
        : [];

      const parsedMemories = storedMemories
        ? JSON.parse(storedMemories)
        : [];

      setCapsules(
        Array.isArray(parsedCapsules) ? parsedCapsules : []
      );

      setMemories(
        Array.isArray(parsedMemories) ? parsedMemories : []
      );
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const formatDate = (selectedDate) => {
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const year = selectedDate.getFullYear();

    return `${day}/${month}/${year}`;
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);

    if (event.type === 'set' && selectedDate) {
      setOpeningDate(selectedDate);
    }
  };

  const toggleMemorySelection = (memoryId) => {
    setSelectedMemoryIds((previousIds) => {
      if (previousIds.includes(memoryId)) {
        return previousIds.filter((id) => id !== memoryId);
      }

      return [...previousIds, memoryId];
    });
  };

  const handleOpenCapsule = async (capsule) => {
    const currentDate = new Date();
    const openingDate = new Date(capsule.openingDate);

    if (currentDate < openingDate) {
      Alert.alert(
        'Capsule Locked 🔒',
        'This capsule is not ready to open yet!'
      );
      return;
    }

    try {
      const updatedCapsules = capsules.map((item) =>
        item.id === capsule.id
          ? { ...item, opened: true }
          : item
      );

      await AsyncStorage.setItem(
        'capsules',
        JSON.stringify(updatedCapsules)
      );

      setCapsules(updatedCapsules);
      setSelectedCapsule(capsule);
    } catch (error) {
      console.error('Error opening capsule:', error);
      Alert.alert('Error', 'Could not open this capsule.');
    }
  };


  const handleSave = async () => {
    if (!title.trim() || !message.trim() || !openingDate) {
      Alert.alert(
        'Missing Information',
        'Please complete all fields.'
      );
      return;
    }

    if (openingDate.getTime() <= Date.now()) {
      Alert.alert(
        'Invalid Date',
        'Please choose a future opening date.'
      );
      return;
    }

    if (saving) return;

    setSaving(true);

    try {
      const newCapsule = {
        id: Date.now().toString(),
        title: title.trim(),
        message: message.trim(),
        openingDate: openingDate.toISOString(),
        createdAt: new Date().toISOString(),
        opened: false,
        memoryIds: selectedMemoryIds,
      };

      const updatedCapsules = [...capsules, newCapsule];

      await AsyncStorage.setItem(
        'capsules',
        JSON.stringify(updatedCapsules)
      );

      setCapsules(updatedCapsules);

      Alert.alert(
        'Time Capsule Created!',
        'Your message and selected memories have been safely stored for the future.'
      );

      setTitle('');
      setMessage('');
      setOpeningDate(null);
      setSelectedMemoryIds([]);
    } catch (error) {
      console.error('Error saving capsule:', error);
      Alert.alert('Error', 'Could not save your time capsule.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#101827" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>Time Capsules ⏳</Text>

        <Text style={styles.subtitle}>
          Send a message and memories to your future self.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>Capsule Title</Text>

          <TextInput
            style={styles.input}
            placeholder="e.g. Open on my birthday"
            placeholderTextColor="#8491A3"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Your Future Message</Text>

          <TextInput
            style={[styles.input, styles.messageInput]}
            placeholder="Write something for your future self..."
            placeholderTextColor="#8491A3"
            multiline
            textAlignVertical="top"
            value={message}
            onChangeText={setMessage}
          />

          <Text style={styles.label}>Opening Date</Text>

          <Pressable
            style={styles.input}
            onPress={() => setShowDatePicker(true)}
          >
            <Text
              style={
                openingDate
                  ? styles.dateText
                  : styles.placeholderText
              }
            >
              {openingDate
                ? formatDate(openingDate)
                : 'Select a future date'}
            </Text>
          </Pressable>

          {showDatePicker && (
            <DateTimePicker
              value={openingDate || new Date(Date.now() + 86400000)}
              mode="date"
              display="default"
              minimumDate={new Date(Date.now() + 86400000)}
              onChange={handleDateChange}
            />
          )}

          <Text style={styles.label}>
            Select Memories to Include
          </Text>

          <Text style={styles.selectionHint}>
            Choose memories you want to keep inside this capsule.
          </Text>

          {memories.length === 0 ? (
            <View style={styles.noMemories}>
              <Text style={styles.noMemoriesText}>
                No saved memories yet. Create some memories first!
              </Text>
            </View>
          ) : (
            memories.map((memory) => {
              const isSelected = selectedMemoryIds.includes(memory.id);

              return (
                <Pressable
                  key={memory.id}
                  style={[
                    styles.memoryOption,
                    isSelected && styles.selectedMemoryOption,
                  ]}
                  onPress={() => toggleMemorySelection(memory.id)}
                >
                  <View style={styles.memoryCheckbox}>
                    <Text style={styles.checkboxText}>
                      {isSelected ? '✓' : ''}
                    </Text>
                  </View>

                  <View style={styles.memoryDetails}>
                    <Text style={styles.memoryTitle}>
                      {memory.title}
                    </Text>

                    <Text style={styles.memoryDate}>
                      {memory.date || 'Saved memory'}
                    </Text>
                  </View>
                </Pressable>
              );
            })
          )}

          <Text style={styles.selectedCount}>
            {selectedMemoryIds.length} memories selected
          </Text>

          <Pressable
            style={[
              styles.saveButton,
              saving && styles.disabledButton,
            ]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.saveButtonText}>
              {saving ? 'Saving...' : 'Create Time Capsule'}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>
          Your Capsules ({capsules.length})
        </Text>

        {capsules.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>⌛</Text>
            <Text style={styles.emptyTitle}>No Capsules Yet</Text>
            <Text style={styles.emptyText}>
              Your future messages will appear here.
            </Text>
          </View>
        ) : (
          capsules.slice().reverse().map((capsule) => (
            <View style={styles.capsuleCard} key={capsule.id}>
              <Text style={styles.capsuleTitle}>
                {capsule.title}
              </Text>

              <Text style={styles.capsuleDate}>
                Opens: {formatDate(new Date(capsule.openingDate))}
              </Text>

              <Text style={styles.capsuleMemoryCount}>
                📸 {(capsule.memoryIds || []).length} memories included
              </Text>

              {new Date() >= new Date(capsule.openingDate) ? (
                <Pressable
                  style={styles.openButton}
                  onPress={() => handleOpenCapsule(capsule)}
                >
                  <Text style={styles.openButtonText}>
                    {capsule.opened ? '🔓 Open Capsule Again' : '🔓 Open Capsule'}
                  </Text>
                </Pressable>
              ) : (
                <Text style={styles.lockedText}>
                  🔒 Waiting for its opening date
                </Text>
              )}

            </View>
          ))
        )}
      </ScrollView>

      <Modal
        visible={selectedCapsule !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedCapsule(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalIcon}>🎉</Text>

            <Text style={styles.modalHeading}>
              Your Time Capsule!
            </Text>

            {selectedCapsule && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.modalTitle}>
                  {selectedCapsule.title}
                </Text>

                <Text style={styles.modalLabel}>
                  Your Future Message
                </Text>

                <Text style={styles.modalMessage}>
                  {selectedCapsule.message}
                </Text>

                <Text style={styles.modalLabel}>
                  Memories Inside
                </Text>

                {memories.filter((memory) =>
                  (selectedCapsule.memoryIds || []).includes(memory.id)
                ).length === 0 ? (
                  <Text style={styles.modalMessage}>
                    No memories were included in this capsule.
                  </Text>
                ) : (
                  memories
                    .filter((memory) =>
                      (selectedCapsule.memoryIds || []).includes(memory.id)
                    )
                    .map((memory) => (
                      <View style={styles.modalMemoryCard} key={memory.id}>
                        <Text style={styles.modalMemoryTitle}>
                          {memory.title}
                        </Text>

                        <Text style={styles.modalMemoryDate}>
                          {memory.date}
                        </Text>

                        <Text style={styles.modalMemoryStory}>
                          {memory.story}
                        </Text>
                      </View>
                    ))
                )}
              </ScrollView>
            )}

            <Pressable
              style={styles.closeButton}
              onPress={() => setSelectedCapsule(null)}
            >
              <Text style={styles.closeButtonText}>
                Close Capsule
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101827',
    paddingHorizontal: 22,
    paddingTop: 25,
  },
  heading: {
    color: '#E4C477',
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#B8C2D1',
    fontSize: 15,
    marginTop: 10,
    marginBottom: 20,
  },
  form: {
    marginBottom: 25,
  },
  label: {
    color: '#E4C477',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 17,
    marginBottom: 9,
  },
  input: {
    backgroundColor: '#172438',
    borderColor: '#263449',
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    color: '#FFFFFF',
    fontSize: 15,
  },
  messageInput: {
    height: 125,
  },
  placeholderText: {
    color: '#8491A3',
    fontSize: 15,
  },
  dateText: {
    color: '#FFFFFF',
    fontSize: 15,
  },
  selectionHint: {
    color: '#8491A3',
    fontSize: 13,
    marginBottom: 10,
  },
  noMemories: {
    backgroundColor: '#172438',
    padding: 15,
    borderRadius: 12,
  },
  noMemoriesText: {
    color: '#8491A3',
    fontSize: 13,
  },
  memoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#172438',
    borderColor: '#263449',
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
    marginBottom: 9,
  },
  selectedMemoryOption: {
    borderColor: '#C6A45C',
    backgroundColor: '#243044',
  },
  memoryCheckbox: {
    width: 23,
    height: 23,
    borderWidth: 1.5,
    borderColor: '#C6A45C',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxText: {
    color: '#E4C477',
    fontSize: 16,
    fontWeight: 'bold',
  },
  memoryDetails: {
    flex: 1,
  },
  memoryTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  memoryDate: {
    color: '#8491A3',
    fontSize: 12,
    marginTop: 5,
  },
  selectedCount: {
    color: '#C6A45C',
    fontSize: 13,
    marginTop: 8,
  },
  saveButton: {
    backgroundColor: '#C6A45C',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 28,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#101827',
    fontSize: 16,
    fontWeight: 'bold',
  },
  sectionTitle: {
    color: '#E4C477',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  emptyCard: {
    backgroundColor: '#172438',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    marginBottom: 25,
  },
  emptyIcon: {
    fontSize: 40,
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
    marginTop: 8,
    textAlign: 'center',
  },
  capsuleCard: {
    backgroundColor: '#172438',
    borderColor: '#263449',
    borderWidth: 1,
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
  },
  capsuleTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  capsuleDate: {
    color: '#B8C2D1',
    fontSize: 13,
    marginTop: 10,
  },
  capsuleMemoryCount: {
    color: '#B8C2D1',
    fontSize: 13,
    marginTop: 10,
  },
  lockedText: {
    color: '#C6A45C',
    fontSize: 12,
    marginTop: 12,
  },
  openButton: {
    backgroundColor: '#C6A45C',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  openButtonText: {
    color: '#101827',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#172438',
    borderRadius: 20,
    padding: 22,
    maxHeight: '85%',
  },
  modalIcon: {
    fontSize: 42,
    textAlign: 'center',
  },
  modalHeading: {
    color: '#E4C477',
    fontSize: 23,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 12,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  modalLabel: {
    color: '#E4C477',
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 8,
  },
  modalMessage: {
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 23,
  },
  modalMemoryCard: {
    backgroundColor: '#101827',
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
  },
  modalMemoryTitle: {
    color: '#E4C477',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalMemoryDate: {
    color: '#8491A3',
    fontSize: 12,
    marginTop: 5,
  },
  modalMemoryStory: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
  },
  closeButton: {
    backgroundColor: '#C6A45C',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  closeButtonText: {
    color: '#101827',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
