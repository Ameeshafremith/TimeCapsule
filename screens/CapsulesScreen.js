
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
import { useFocusEffect } from '@react-navigation/native';

export default function CapsulesScreen() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [openingDate, setOpeningDate] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [capsules, setCapsules] = useState([]);
  const [saving, setSaving] = useState(false);

  const loadCapsules = async () => {
    try {
      const storedCapsules = await AsyncStorage.getItem('capsules');

      setCapsules(
        storedCapsules ? JSON.parse(storedCapsules) : []
      );
    } catch (error) {
      console.error('Error loading capsules:', error);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadCapsules();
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
      };

      const updatedCapsules = [...capsules, newCapsule];

      await AsyncStorage.setItem(
        'capsules',
        JSON.stringify(updatedCapsules)
      );

      setCapsules(updatedCapsules);

      Alert.alert(
        'Time Capsule Created!',
        'Your message has been safely stored for the future.'
      );

      setTitle('');
      setMessage('');
      setOpeningDate(null);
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
          Send a message to your future self.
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
            <Text style={openingDate ? styles.dateText : styles.placeholderText}>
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

          <Pressable
            style={[styles.saveButton, saving && styles.disabledButton]}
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

              <Text style={styles.lockedText}>
                🔒 Waiting for its opening date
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
  lockedText: {
    color: '#C6A45C',
    fontSize: 12,
    marginTop: 12,
  },
});
