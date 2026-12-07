
import React, { useState, useEffect } from 'react';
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

import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CreateMemoryScreen({ navigation, route }) {
  const memoryToEdit = route.params?.memoryToEdit;

  const [title, setTitle] = useState('');
  const [story, setStory] = useState('');
  const [date, setDate] = useState(null);
  const [category, setCategory] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const isEditing = Boolean(memoryToEdit);

  // Convert DD/MM/YYYY into a JavaScript Date.
  const parseDate = (dateString) => {
    if (!dateString) return new Date();

    const parts = dateString.split('/');

    if (parts.length !== 3) return new Date();

    const day = Number(parts[0]);
    const month = Number(parts[1]);
    const year = Number(parts[2]);

    return new Date(year, month - 1, day);
  };

  // Load the selected memory into the form.
  useEffect(() => {
    if (memoryToEdit) {
      setTitle(memoryToEdit.title || '');
      setStory(memoryToEdit.story || '');
      setDate(parseDate(memoryToEdit.date));
      setCategory(memoryToEdit.category || '');
    }
  }, [memoryToEdit]);

  const formatDate = (selectedDate) => {
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const year = selectedDate.getFullYear();

    return `${day}/${month}/${year}`;
  };

  const resetForm = () => {
    setTitle('');
    setStory('');
    setDate(null);
    setCategory('');
    setShowDatePicker(false);
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);

    if (event.type === 'set' && selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleCancelEdit = () => {
    resetForm();

    navigation.setParams({
      memoryToEdit: undefined,
    });

    navigation.navigate('Memories');
  };

  const handleSave = async () => {
    if (!title.trim() || !story.trim() || !date || !category.trim()) {
      Alert.alert('Missing Information', 'Please complete all fields.');
      return;
    }

    if (saving) return;

    setSaving(true);

    try {
      const existingMemories = await AsyncStorage.getItem('memories');

      const memories = existingMemories
        ? JSON.parse(existingMemories)
        : [];

      if (isEditing) {
        // Find the existing memory.
        const memoryIndex = memories.findIndex(
          (memory) => memory.id === memoryToEdit.id
        );

        if (memoryIndex === -1) {
          Alert.alert(
            'Memory Not Found',
            'This memory could not be found. Please return to your memories list.'
          );
          return;
        }

        // Update the existing record without changing its ID.
        memories[memoryIndex] = {
          ...memories[memoryIndex],
          title: title.trim(),
          story: story.trim(),
          date: formatDate(date),
          category: category.trim(),
        };

        await AsyncStorage.setItem(
          'memories',
          JSON.stringify(memories)
        );

        resetForm();

        navigation.setParams({
          memoryToEdit: undefined,
        });

        navigation.navigate('Memories');

        Alert.alert(
          'Memory Updated!',
          'Your memory has been updated successfully.'
        );
      } else {
        // Create a completely new memory.
        const newMemory = {
          id: Date.now().toString(),
          title: title.trim(),
          story: story.trim(),
          date: formatDate(date),
          category: category.trim(),
          createdAt: new Date().toISOString(),
        };

        memories.push(newMemory);

        await AsyncStorage.setItem(
          'memories',
          JSON.stringify(memories)
        );

        Alert.alert(
          'Success!',
          'Your memory has been saved!'
        );

        resetForm();
      }
    } catch (error) {
      console.error('Error saving memory:', error);

      Alert.alert(
        'Error',
        'Could not save your memory. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <AuroraBackground />

      <StatusBar
        barStyle="light-content"
        backgroundColor="#070514"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <Text style={styles.heading}>
          {isEditing ? 'Edit Your Memory' : 'Create a Memory'}
        </Text>

        <Text style={styles.subtitle}>
          {isEditing
            ? 'Make changes to your precious moment.'
            : 'Capture a moment you never want to forget.'}
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>Memory Title</Text>

          <TextInput
            style={styles.input}
            placeholder="Give your memory a title"
            placeholderTextColor="#9A97B8"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Your Story</Text>

          <TextInput
            style={[styles.input, styles.storyInput]}
            placeholder="Write about this special moment..."
            placeholderTextColor="#9A97B8"
            multiline
            textAlignVertical="top"
            value={story}
            onChangeText={setStory}
          />

          <Text style={styles.label}>Memory Date</Text>

          <Pressable
            style={styles.input}
            onPress={() => setShowDatePicker(true)}
          >
            <Text
              style={date ? styles.dateText : styles.placeholderText}
            >
              {date ? formatDate(date) : 'Select a date'}
            </Text>
          </Pressable>

          {showDatePicker && (
            <DateTimePicker
              value={date || new Date()}
              mode="date"
              display="default"
              maximumDate={new Date()}
              onChange={handleDateChange}
            />
          )}

          <Text style={styles.label}>Category</Text>

          <TextInput
            style={styles.input}
            placeholder="e.g. Family, Travel, Friends"
            placeholderTextColor="#9A97B8"
            value={category}
            onChangeText={setCategory}
          />

          <Pressable
            style={[
              styles.saveButton,
              saving && styles.disabledButton,
            ]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.saveButtonText}>
              {saving
                ? (isEditing ? 'Updating...' : 'Saving...')
                : (isEditing ? 'Update Memory' : 'Save Memory')}
            </Text>
          </Pressable>

          {isEditing && (
            <Pressable
              style={styles.cancelButton}
              onPress={handleCancelEdit}
              disabled={saving}
            >
              <Text style={styles.cancelButtonText}>
                Cancel Editing
              </Text>
            </Pressable>
          )}
        </View>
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
    marginBottom: 25,
  },

  form: {
    marginBottom: 30,
  },

  label: {
    color: '#B9A8FF',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 9,
    marginTop: 15,
  },

  input: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    color: '#FFFFFF',
    fontSize: 15,
  },

  placeholderText: {
    color: '#9A97B8',
    fontSize: 15,
  },

  dateText: {
    color: '#FFFFFF',
    fontSize: 15,
  },

  storyInput: {
    height: 140,
  },

  saveButton: {
    backgroundColor: '#7C5CFF',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 30,
  },

  disabledButton: {
    opacity: 0.6,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  cancelButton: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 14,
  },

  cancelButtonText: {
    color: '#C4C0E0',
    fontSize: 15,
    fontWeight: '600',
  },
});
