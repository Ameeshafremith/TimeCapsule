
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
  Keyboard,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAccountStorage } from '../utils/accountStorage';

import ParallaxScrollView from '../components/ParallaxScrollView';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';

import {
  COLORS,
  GRADIENTS,
  FONTS,
  RADII,
} from '../constants/theme';

import { LinearGradient } from 'expo-linear-gradient';
import { parseMemoryRecords, isValidMemoryDate } from '../utils/memoryStorage';

const CATEGORIES = [
  { name: 'Family', icon: 'people-outline' },
  { name: 'Friends', icon: 'heart-outline' },
  { name: 'Travel', icon: 'airplane-outline' },
  { name: 'Achievement', icon: 'trophy-outline' },
  { name: 'Everyday', icon: 'sunny-outline' },
  { name: 'Other', icon: 'sparkles-outline' },
];

export default function CreateMemoryScreen({ navigation, route }) {
  const AsyncStorage = useAccountStorage();
  const memoryToEdit = route.params?.memoryToEdit;

  const [title, setTitle] = useState('');
  const [story, setStory] = useState('');
  const [date, setDate] = useState(null);
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const saveLock = useRef(false);

  const isEditing = Boolean(memoryToEdit);

  // Convert DD/MM/YYYY into a JavaScript Date.
  const parseDate = (dateString) => {
    if (!isValidMemoryDate(dateString)) return null;

    const parts = dateString.split('/');

    if (parts.length !== 3) return new Date();

    const day = Number(parts[0]);
    const month = Number(parts[1]);
    const year = Number(parts[2]);

    return new Date(year, month - 1, day);
  };

  // Format date as DD/MM/YYYY.
  const formatDate = (selectedDate) => {
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const year = selectedDate.getFullYear();

    return `${day}/${month}/${year}`;
  };

  // Populate form when editing a memory.
  useEffect(() => {
    if (memoryToEdit) {
      setTitle(memoryToEdit.title || '');
      setStory(memoryToEdit.story || '');
      setDate(parseDate(memoryToEdit.date));

      const existingCategory = memoryToEdit.category || '';

      if (CATEGORIES.some((item) => item.name === existingCategory)) {
        setCategory(existingCategory);
        setCustomCategory('');
      } else {
        setCategory('Other');
        setCustomCategory(existingCategory);
      }
    } else {
      resetForm();
    }
  }, [memoryToEdit]);

  const resetForm = () => {
    setTitle('');
    setStory('');
    setDate(null);
    setCategory('');
    setCustomCategory('');
    setShowDatePicker(false);
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);

    if (event.type === 'set' && selectedDate && !Number.isNaN(selectedDate.getTime())) {
      setDate(selectedDate);
    }
  };

  const handleCategorySelect = (selectedCategory) => {
    setCategory(selectedCategory);

    if (selectedCategory !== 'Other') {
      setCustomCategory('');
    }
  };

  const handleCancelEdit = () => {
    Keyboard.dismiss();
    resetForm();

    navigation.setParams({
      memoryToEdit: undefined,
    });

    navigation.navigate('Memories');
  };

  const handleSave = async () => {
    Keyboard.dismiss();

    const finalCategory =
      category === 'Other'
        ? customCategory.trim()
        : category.trim();

    if (
      !title.trim() ||
      !story.trim() ||
      !date ||
      !category.trim() ||
      !finalCategory
    ) {
      Alert.alert(
        'Missing Information',
        'Please complete the title, story, date and category before saving.'
      );
      return;
    }

    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
      Alert.alert('Invalid Date', 'Please choose a valid date for this memory.');
      return;
    }

    const selectedDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (selectedDate > today) {
      Alert.alert('Invalid Date', 'A memory date cannot be in the future.');
      return;
    }

    if (saveLock.current) return;
    saveLock.current = true;
    setSaving(true);

    try {
      const existingMemories = await AsyncStorage.getItem('memories');
      const memories = parseMemoryRecords(existingMemories);

      if (isEditing) {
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
          category: finalCategory,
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
        // Create a new memory.
        let newId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        while (memories.some((memory) => memory.id === newId)) {
          newId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        }

        const newMemory = {
          id: newId,
          title: title.trim(),
          story: story.trim(),
          date: formatDate(date),
          category: finalCategory,
          createdAt: new Date().toISOString(),
        };

        memories.push(newMemory);

        await AsyncStorage.setItem(
          'memories',
          JSON.stringify(memories)
        );

        resetForm();

        Alert.alert(
          'Memory Saved!',
          'Your special moment has been added to your collection.'
        );
      }
    } catch (error) {
      console.error('Error saving memory:', error);

      Alert.alert(
        'Error',
        'Could not save your memory. Please try again.'
      );
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  };

  return (
    <ParallaxScrollView>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.eyebrow}>
            {isEditing ? 'UPDATE YOUR STORY' : 'CAPTURE A MOMENT'}
          </Text>

          <Text style={styles.heading}>
            {isEditing ? 'Edit Memory' : 'Create Memory'}
          </Text>

          <Text style={styles.subtitle}>
            {isEditing
              ? 'Every detail matters. Make this memory yours.'
              : 'Some moments deserve to last forever.'}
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

      {/* Decorative introduction */}
      <GlassCard style={styles.introCard} padding={17}>
        <View style={styles.introRow}>
          <View style={styles.introIcon}>
            <Ionicons
              name="sparkles"
              size={21}
              color={COLORS.violetLight}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.introTitle}>
              A moment worth remembering
            </Text>

            <Text style={styles.introText}>
              Take a little time to preserve the details of your special moment.
            </Text>
          </View>
        </View>
      </GlassCard>

      {/* Form */}
      <GlassCard style={styles.formCard} padding={19} intensity={45}>

        {/* Title */}
        <View style={styles.fieldHeading}>
          <Ionicons
            name="text-outline"
            size={18}
            color={COLORS.violetLight}
          />
          <Text style={styles.label}>Memory Title</Text>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Give your memory a beautiful title..."
          placeholderTextColor={COLORS.muted}
          value={title}
          onChangeText={setTitle}
          maxLength={80}
          returnKeyType="next"
        />

        <Text style={styles.helperText}>
          Keep it short and meaningful.
        </Text>

        {/* Story */}
        <View style={styles.fieldHeading}>
          <Ionicons
            name="book-outline"
            size={18}
            color={COLORS.magenta}
          />
          <Text style={styles.label}>Your Story</Text>
        </View>

        <TextInput
          style={[styles.input, styles.storyInput]}
          placeholder="Write about this special moment. What happened? Who was there? How did it make you feel?"
          placeholderTextColor={COLORS.muted}
          multiline
          textAlignVertical="top"
          value={story}
          onChangeText={setStory}
          maxLength={3000}
        />

        <Text style={styles.characterCount}>
          {story.length}/3000 characters
        </Text>

        {/* Date */}
        <View style={styles.fieldHeading}>
          <Ionicons
            name="calendar-outline"
            size={18}
            color={COLORS.cyan}
          />
          <Text style={styles.label}>Memory Date</Text>
        </View>

        <Pressable
          style={styles.dateSelector}
          onPress={() => {
            Keyboard.dismiss();
            setShowDatePicker(true);
          }}
          accessibilityRole="button"
          accessibilityLabel="Select memory date"
        >
          <View style={styles.dateIcon}>
            <Ionicons
              name="calendar"
              size={22}
              color={COLORS.cyan}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.dateLabel}>
              {date ? 'Selected Date' : 'When did it happen?'}
            </Text>

            <Text
              style={[
                styles.dateValue,
                !date && styles.datePlaceholder,
              ]}
            >
              {date ? formatDate(date) : 'Choose a date'}
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={20}
            color={COLORS.violetLight}
          />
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

        {/* Category */}
        <View style={styles.fieldHeading}>
          <Ionicons
            name="pricetag-outline"
            size={18}
            color={COLORS.magenta}
          />
          <Text style={styles.label}>Choose a Category</Text>
        </View>

        <Text style={styles.categoryHint}>
          Select the category that best describes your memory.
        </Text>

        <View style={styles.categoryGrid}>
          {CATEGORIES.map((item) => {
            const selected = category === item.name;

            return (
              <Pressable
                key={item.name}
                onPress={() => handleCategorySelect(item.name)}
                style={[
                  styles.categoryOption,
                  selected && styles.categorySelected,
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <Ionicons
                  name={item.icon}
                  size={17}
                  color={
                    selected
                      ? COLORS.white
                      : COLORS.violetLight
                  }
                />

                <Text
                  style={[
                    styles.categoryOptionText,
                    selected && styles.categorySelectedText,
                  ]}
                >
                  {item.name}
                </Text>

                {selected && (
                  <Ionicons
                    name="checkmark-circle"
                    size={15}
                    color={COLORS.white}
                  />
                )}
              </Pressable>
            );
          })}
        </View>

        {category === 'Other' && (
          <View style={styles.customCategoryContainer}>
            <Text style={styles.customCategoryLabel}>
              Enter your category
            </Text>

            <TextInput
              style={styles.input}
              placeholder="e.g. Graduation, Celebration..."
              placeholderTextColor={COLORS.muted}
              value={customCategory}
              onChangeText={setCustomCategory}
              maxLength={40}
            />
          </View>
        )}

      </GlassCard>

      {/* Save section */}
      <View style={styles.saveSection}>
        <View style={styles.saveNote}>
          <Ionicons
            name="shield-checkmark-outline"
            size={18}
            color={COLORS.cyan}
          />

          <Text style={styles.saveNoteText}>
            Your memories are safely stored on your device.
          </Text>
        </View>

        <GradientButton
          title={
            saving
              ? (isEditing ? 'Updating Memory...' : 'Saving Memory...')
              : (isEditing ? 'Update Memory' : 'Save Memory')
          }
          icon={saving ? undefined : 'checkmark-circle-outline'}
          onPress={handleSave}
          disabled={saving}
          style={styles.saveButton}
        />

        {isEditing && (
          <GradientButton
            title="Cancel Editing"
            icon="close-circle-outline"
            variant="ghost"
            onPress={handleCancelEdit}
            disabled={saving}
            style={styles.cancelButton}
          />
        )}
      </View>

    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 23,
  },

  headerText: {
    flex: 1,
    paddingRight: 10,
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
    fontWeight: '900',
  },

  subtitle: {
    color: COLORS.textSecondary,
    fontSize: FONTS.body,
    lineHeight: 22,
    marginTop: 8,
  },

  headerIcon: {
    width: 53,
    height: 53,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },

  introCard: {
    marginBottom: 22,
    borderColor: 'rgba(185,168,255,0.25)',
  },

  introRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  introIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: 'rgba(139,107,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  introTitle: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '800',
  },

  introText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    lineHeight: 19,
    marginTop: 4,
  },

  formCard: {
    borderColor: 'rgba(185,168,255,0.25)',
  },

  fieldHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 22,
    marginBottom: 11,
  },

  label: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '800',
  },

  input: {
    backgroundColor: 'rgba(255,255,255,0.065)',
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: RADII.medium,
    paddingHorizontal: 15,
    paddingVertical: 15,
    color: COLORS.white,
    fontSize: FONTS.body,
  },

  helperText: {
    color: COLORS.muted,
    fontSize: FONTS.caption,
    marginTop: 7,
  },

  storyInput: {
    height: 155,
    lineHeight: 23,
    paddingTop: 15,
  },

  characterCount: {
    color: COLORS.muted,
    fontSize: FONTS.caption,
    textAlign: 'right',
    marginTop: 7,
  },

  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 14,
    borderRadius: RADII.medium,
    backgroundColor: 'rgba(79,216,240,0.055)',
    borderWidth: 1,
    borderColor: 'rgba(79,216,240,0.24)',
  },

  dateIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: 'rgba(79,216,240,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  dateLabel: {
    color: COLORS.muted,
    fontSize: FONTS.caption,
  },

  dateValue: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '800',
    marginTop: 5,
  },

  datePlaceholder: {
    color: COLORS.violetLight,
  },

  categoryHint: {
    color: COLORS.muted,
    fontSize: FONTS.small,
    lineHeight: 19,
    marginBottom: 14,
  },

  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },

  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: RADII.medium,
    backgroundColor: 'rgba(139,107,255,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(185,168,255,0.2)',
  },

  categorySelected: {
    backgroundColor: 'rgba(139,107,255,0.42)',
    borderColor: COLORS.violetLight,
  },

  categoryOptionText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.small,
    fontWeight: '700',
  },

  categorySelectedText: {
    color: COLORS.white,
  },

  customCategoryContainer: {
    marginTop: 18,
  },

  customCategoryLabel: {
    color: COLORS.violetLight,
    fontSize: FONTS.small,
    fontWeight: '700',
    marginBottom: 9,
  },

  saveSection: {
    marginTop: 24,
    marginBottom: 20,
  },

  saveNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 17,
  },

  saveNoteText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption,
  },

  saveButton: {
    width: '100%',
  },

  cancelButton: {
    marginTop: 13,
  },

});
