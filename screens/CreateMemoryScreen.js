import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { validImageData } from '../utils/photo';
import * as ImagePicker from 'expo-image-picker';
import MemoryPhoto from '../components/MemoryPhoto';
import {auth} from '../services/firebase';
import {uploadPhoto,removePhoto} from '../services/mediaService';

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

  const [photo,setPhoto]=useState(null);
  const [draft,setDraft]=useState(null);
  const [picking,setPicking]=useState(false);
  const pickLock=useRef(false);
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
      setPhoto(memoryToEdit.photo || null); setDraft(null);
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
    setPhoto(null); setDraft(null);
    setTitle('');
    setStory('');
    setDate(null);
    setCategory('');
    setCustomCategory('');
    setShowDatePicker(false);
  };

  const handleDateChange = (_event, selectedDate) => {
    setShowDatePicker(false);

    if (selectedDate && !Number.isNaN(selectedDate.getTime())) {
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

  const pickPhoto = async (camera) => {
    if (pickLock.current || saveLock.current) return;
    pickLock.current=true; setPicking(true);
    try {
      if(camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) { Alert.alert('Camera permission required'); return; }
      const options={mediaTypes:['images'],allowsEditing:true,quality:0.85,base64:false};
      const result=await (camera?ImagePicker.launchCameraAsync(options):ImagePicker.launchImageLibraryAsync(options));
      if (!result.canceled && result.assets?.[0]?.uri) {
        const asset = result.assets[0];
        for (const [size, quality] of [[1200,0.7],[900,0.6],[640,0.45],[400,0.35]]) {
          const context = ImageManipulator.manipulate(asset.uri);
          if (Math.max(asset.width, asset.height) > size) context.resize(asset.width >= asset.height ? {width:size} : {height:size});
          const image = await context.renderAsync();
          const compressed = await image.saveAsync({format:SaveFormat.JPEG,compress:quality,base64:true});
          if (validImageData(compressed.base64)) { setDraft(compressed); return; }
        }
        throw new Error('Could not compress this photo. Choose another image.');
      }
    } catch(e) { Alert.alert('Photo selection failed',e.message); }
    finally {pickLock.current=false;setPicking(false);}
  };
  const handleSave = async () => {
    if(pickLock.current) return;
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

    const uid=auth?.currentUser?.uid;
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

        const oldPhoto=memories[memoryIndex].photo;
        if ((oldPhoto?.id || null) !== (memoryToEdit.photo?.id || null)) throw new Error('Photo changed on another device. Reopen this memory.');
        const nextPhoto=draft?await uploadPhoto(uid,draft.base64):photo;
        // Update the existing record without changing its ID.
        memories[memoryIndex] = {
          ...memories[memoryIndex],
          photo: nextPhoto,
          title: title.trim(),
          story: story.trim(),
          date: formatDate(date),
          category: finalCategory,
        };

        await AsyncStorage.setItem(
          'memories',
          JSON.stringify(memories)
        );

        if(oldPhoto && oldPhoto.id!==nextPhoto?.id) { try {await removePhoto(uid,oldPhoto);} catch(e){console.warn('Photo cleanup pending',e.code);Alert.alert('Photo cleanup pending','The memory was saved, but the old cloud photo could not be removed.');} }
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

        const nextPhoto=draft?await uploadPhoto(uid,draft.base64):photo;
        const newMemory = {
          photo: nextPhoto,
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
        error.message || 'Could not save your memory. Please try again.'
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
            onValueChange={handleDateChange}
            onDismiss={() => setShowDatePicker(false)}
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

      <GlassCard padding={17} style={{marginTop:16}}>
        <Text style={styles.label}>Photo attachment (optional)</Text>
        <Text style={styles.helperText}>One compressed photo, up to 450 KB.</Text>
        <MemoryPhoto photo={photo} uri={draft?.uri}/>
        <GradientButton title="Choose from gallery" icon="images-outline" variant="ghost" disabled={saving||picking} onPress={()=>pickPhoto(false)}/>
        <GradientButton style={{marginTop:10}} title="Take photo" icon="camera-outline" variant="ghost" disabled={saving||picking} onPress={()=>pickPhoto(true)}/>
        {(photo||draft)&&<GradientButton style={{marginTop:10}} title="Remove photo" variant="ghost" disabled={saving||picking} onPress={()=>{setPhoto(null);setDraft(null);}}/>}
        {saving&&draft&&<Text style={styles.helperText}>Uploading photo and saving memory…</Text>}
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
            Your memories are saved to your account.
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
          disabled={saving||picking}
          style={styles.saveButton}
        />

        {isEditing && (
          <GradientButton
            title="Cancel Editing"
            icon="close-circle-outline"
            variant="ghost"
            onPress={handleCancelEdit}
            disabled={saving||picking}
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
