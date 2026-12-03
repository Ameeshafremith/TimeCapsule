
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
} from 'react-native';

import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CreateMemoryScreen() {
  const [title, setTitle] = useState('');
  const [story, setStory] = useState('');
  const [date, setDate] = useState(null);
  const [category, setCategory] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const formatDate = (selectedDate) => {
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const year = selectedDate.getFullYear();

    return `${day}/${month}/${year}`;
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);

    if (event.type === 'set' && selectedDate) {
      setDate(selectedDate);
    }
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

      const newMemory = {
        id: Date.now().toString(),
        title: title.trim(),
        story: story.trim(),
        date: formatDate(date),
        category: category.trim(),
        createdAt: new Date().toISOString(),
      };

      memories.push(newMemory);

      await AsyncStorage.setItem('memories', JSON.stringify(memories));

      Alert.alert('Success!', 'Your memory has been saved!');

      setTitle('');
      setStory('');
      setDate(null);
      setCategory('');
    } catch (error) {
      console.error('Error saving memory:', error);
      Alert.alert('Error', 'Could not save your memory. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#101827" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>Create a Memory</Text>
        <Text style={styles.subtitle}>
          Capture a moment you never want to forget.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>Memory Title</Text>
          <TextInput
            style={styles.input}
            placeholder="Give your memory a title"
            placeholderTextColor="#8491A3"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Your Story</Text>
          <TextInput
            style={[styles.input, styles.storyInput]}
            placeholder="Write about this special moment..."
            placeholderTextColor="#8491A3"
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
            <Text style={date ? styles.dateText : styles.placeholderText}>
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
            placeholderTextColor="#8491A3"
            value={category}
            onChangeText={setCategory}
          />

          <Pressable
            style={[styles.saveButton, saving && styles.disabledButton]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.saveButtonText}>
              {saving ? 'Saving...' : 'Save Memory'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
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
    marginBottom: 25,
  },
  form: {
    marginBottom: 30,
  },
  label: {
    color: '#E4C477',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 9,
    marginTop: 15,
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
  placeholderText: {
    color: '#8491A3',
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
    backgroundColor: '#C6A45C',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 30,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#101827',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
