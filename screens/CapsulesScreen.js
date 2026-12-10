import { SafeAreaView } from "react-native-safe-area-context";
import React, { useEffect, useRef, useState } from "react";
import AuroraBackground from "../components/AuroraBackground";
import GlassCard from "../components/GlassCard";
import GradientButton from "../components/GradientButton";
import { COLORS,FONTS } from "../constants/theme";
import { getCapsuleStatus, parseCapsules } from "../utils/capsuleLifecycle";
import { parseMemoryRecords } from "../utils/memoryStorage";
import { Ionicons } from "@expo/vector-icons";

import {
  ScrollView,
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
  StatusBar,
  Modal,
  Animated,
  Easing,
  AccessibilityInfo,
} from "react-native";

import { useAccountStorage } from "../utils/accountStorage";
import { useFocusEffect } from "@react-navigation/native";

export default function CapsulesScreen() {
  const AsyncStorage = useAccountStorage();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [openingDate, setOpeningDate] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [draftDate, setDraftDate] = useState(null);
  const [calendarMonth, setCalendarMonth] = useState(null);
  const [capsules, setCapsules] = useState([]);
  const [memories, setMemories] = useState([]);
  const [selectedMemoryIds, setSelectedMemoryIds] = useState([]);
  const [saving, setSaving] = useState(false);
  const [selectedCapsule, setSelectedCapsule] = useState(null);
  const [isOpening, setIsOpening] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const chestAnim = useRef(new Animated.Value(0)).current;
  const celebrationAnim = useRef(new Animated.Value(0)).current;
  const [editingCapsuleId, setEditingCapsuleId] = useState(null);
  const [storageHealthy, setStorageHealthy] = useState(false);
  const operationLock = useRef(false);
  const scrollRef = useRef(null);

  const loadData = async () => {
    setStorageHealthy(false);
    try {
      const storedCapsules = await AsyncStorage.getItem("capsules");
      const storedMemories = await AsyncStorage.getItem("memories");
      const parsedCapsules = parseCapsules(storedCapsules);
      const parsedMemories = parseMemoryRecords(storedMemories);

      setCapsules(parsedCapsules);
      setMemories(parsedMemories);
      setStorageHealthy(true);
    } catch (error) {
      console.error("Error loading capsule data:", error);
      setStorageHealthy(false);
      Alert.alert(
        "Storage Needs Attention",
        "Capsules or linked memories could not be loaded or validated. Check your connection and account permissions, then retry. No records were changed.",
      );
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, []),
  );

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);

    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion,
    );

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      bounceAnim.setValue(0);
      return;
    }

    const bounce = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: 1,
          duration: 520,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 520,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay(450),
      ]),
    );

    bounce.start();

    return () => bounce.stop();
  }, [bounceAnim, reduceMotion]);

  useEffect(() => {
    if (!selectedCapsule || !isOpening) return;

    chestAnim.setValue(0);
    celebrationAnim.setValue(0);

    Animated.sequence([
      Animated.timing(chestAnim, {
        toValue: 1,
        duration: 950,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.spring(celebrationAnim, {
          toValue: 1,
          friction: 4,
          tension: 75,
          useNativeDriver: true,
        }),
        Animated.timing(chestAnim, {
          toValue: 1.12,
          duration: 280,
          useNativeDriver: true,
        }),
      ]),
    ]).start(({ finished }) => {
      if (finished) setIsOpening(false);
    });
  }, [selectedCapsule, isOpening, chestAnim, celebrationAnim]);

  // Keep capsule countdowns and lock states updated automatically.
  useEffect(() => {
    if (showDatePicker) return;
    setCurrentTime(new Date());
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, [showDatePicker]);

  const getCapsuleCountdown = (openingDate) => {
    const difference = new Date(openingDate).getTime() - currentTime.getTime();

    if (difference <= 0) {
      return "Ready to open!";
    }

    const totalSeconds = Math.floor(difference / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m remaining`;
    }

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s remaining`;
    }

    if (minutes > 0) {
      return `${minutes}m ${seconds}s remaining`;
    }

    return `${seconds}s remaining`;
  };

  const formatDate = (selectedDate) => {
    const day = String(selectedDate.getDate()).padStart(2, "0");
    const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
    const year = selectedDate.getFullYear();

    return `${day}/${month}/${year}`;
  };

  const getTomorrowStart = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    return tomorrow;
  };

  const applyOpeningDate = (selectedDate) => {
    if (!(selectedDate instanceof Date) || Number.isNaN(selectedDate.getTime()))
      return;
    const date = new Date(selectedDate);
    date.setHours(0, 0, 0, 0);
    if (date.getTime() < getTomorrowStart().getTime()) {
      Alert.alert("Invalid Date", "Please choose tomorrow or a later date.");
      return;
    }
    setOpeningDate(date);
  };

  const openDatePicker = () => {
    const minimum = getTomorrowStart();
    const initial =
      openingDate && openingDate >= minimum ? new Date(openingDate) : minimum;
    setDraftDate(initial);
    setCalendarMonth(new Date(initial.getFullYear(), initial.getMonth(), 1));
    setShowDatePicker(true);
  };

  const shiftCalendar = (months) => {
    setCalendarMonth(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + months, 1),
    );
  };

  const calendarDays = calendarMonth
    ? Array.from({ length: 42 }, (_, index) => {
        const first = new Date(
          calendarMonth.getFullYear(),
          calendarMonth.getMonth(),
          1,
        );
        return new Date(
          first.getFullYear(),
          first.getMonth(),
          index - first.getDay() + 1,
        );
      })
    : [];

  const toggleMemorySelection = (memoryId) => {
    setSelectedMemoryIds((previousIds) => {
      if (previousIds.includes(memoryId)) {
        return previousIds.filter((id) => id !== memoryId);
      }

      return [...previousIds, memoryId];
    });
  };

  const handleOpenCapsule = async (capsule) => {
    if (!storageHealthy || operationLock.current) return;
    const currentDate = new Date();

    if (getCapsuleStatus(capsule, currentDate.getTime()) === "locked") {
      Alert.alert(
        "Capsule Locked 🔒",
        "This capsule is not ready to open yet!",
      );
      return;
    }

    try {
      operationLock.current = true;
      const latest = parseCapsules(await AsyncStorage.getItem("capsules"));
      const fresh = latest.find((item) => item.id === capsule.id);
      if (!fresh || getCapsuleStatus(fresh) === "locked")
        throw new Error("Capsule unavailable");
      capsule = fresh;
      const openedCapsule = capsule.opened
        ? capsule
        : { ...capsule, opened: true, openedAt: new Date().toISOString() };
      const updatedCapsules = latest.map((item) =>
        item.id === capsule.id ? openedCapsule : item,
      );

      await AsyncStorage.setItem("capsules", JSON.stringify(updatedCapsules));

      setCapsules(updatedCapsules);

      setSelectedCapsule(openedCapsule);

      if (!capsule.opened && !reduceMotion) {
        setIsOpening(true);
      } else {
        setIsOpening(false);
      }
    } catch (error) {
      console.error("Error opening capsule:", error);
      Alert.alert("Error", "Could not open this capsule.");
    } finally {
      operationLock.current = false;
    }
  };

  const handleEditCapsule = (capsule) => {
    if (!storageHealthy || operationLock.current) return;
    if (capsule.opened) {
      Alert.alert(
        "Capsule Already Opened",
        "Opened capsules cannot be edited.",
      );
      return;
    }

    setEditingCapsuleId(capsule.id);
    setTitle(capsule.title || "");
    setMessage(capsule.message || "");
    setOpeningDate(new Date(capsule.openingDate));
    setSelectedMemoryIds(capsule.memoryIds || []);

    setShowDatePicker(false);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const cancelCapsuleEdit = () => {
    setEditingCapsuleId(null);
    setTitle("");
    setMessage("");
    setOpeningDate(null);
    setSelectedMemoryIds([]);
    setShowDatePicker(false);
  };

  const handleDeleteCapsule = (capsule) => {
    if (!storageHealthy || operationLock.current) return;
    Alert.alert(
      "Delete Time Capsule?",
      `Are you sure you want to delete "${capsule.title}"? This cannot be undone.`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            if (operationLock.current) return;
            operationLock.current = true;
            try {
              const latest = parseCapsules(
                await AsyncStorage.getItem("capsules"),
              );
              const updatedCapsules = latest.filter(
                (item) => item.id !== capsule.id,
              );

              await AsyncStorage.setItem(
                "capsules",
                JSON.stringify(updatedCapsules),
              );

              setCapsules(updatedCapsules);

              if (selectedCapsule?.id === capsule.id) {
                setSelectedCapsule(null);
                setIsOpening(false);
              }

              if (editingCapsuleId === capsule.id) {
                cancelCapsuleEdit();
              }
            } catch (error) {
              console.error("Error deleting capsule:", error);
              Alert.alert("Error", "Could not delete this capsule.");
            } finally {
              operationLock.current = false;
            }
          },
        },
      ],
    );
  };

  const handleSave = async () => {
    if (!storageHealthy) {
      Alert.alert(
        "Storage Unavailable",
        "Capsule data could not be validated. No changes were saved.",
      );
      return;
    }
    if (operationLock.current) return;
    if (
      !title.trim() ||
      !message.trim() ||
      !openingDate ||
      Number.isNaN(new Date(openingDate).getTime())
    ) {
      Alert.alert("Missing Information", "Please complete all fields.");
      return;
    }

    if (openingDate.getTime() <= Date.now()) {
      Alert.alert("Invalid Date", "Please choose a future opening date.");
      return;
    }

    if (saving) return;

    setSaving(true);
    operationLock.current = true;

    try {
      const latest = parseCapsules(await AsyncStorage.getItem("capsules"));
      const freshMemories = parseMemoryRecords(
        await AsyncStorage.getItem("memories"),
      );
      const availableMemoryIds = new Set(
        freshMemories.map((memory) => memory?.id).filter(Boolean),
      );
      const validMemoryIds = [...new Set(selectedMemoryIds)].filter((id) =>
        availableMemoryIds.has(id),
      );
      if (validMemoryIds.length !== selectedMemoryIds.length)
        throw new Error("Linked memories changed; refresh and select again.");
      let updatedCapsules;

      if (editingCapsuleId) {
        const capsuleExists = latest.some(
          (capsule) => capsule.id === editingCapsuleId && !capsule.opened,
        );
        if (!capsuleExists) {
          Alert.alert(
            "Capsule Not Found",
            "This capsule is no longer available. Please refresh and try again.",
          );
          return;
        }
        updatedCapsules = latest.map((capsule) =>
          capsule.id === editingCapsuleId
            ? {
                ...capsule,
                title: title.trim(),
                message: message.trim(),
                openingDate: openingDate.toISOString(),
                memoryIds: validMemoryIds,
              }
            : capsule,
        );
      } else {
        const newCapsule = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          title: title.trim(),
          message: message.trim(),
          openingDate: openingDate.toISOString(),
          createdAt: new Date().toISOString(),
          opened: false,
          memoryIds: validMemoryIds,
        };

        updatedCapsules = [...latest, newCapsule];
      }

      await AsyncStorage.setItem("capsules", JSON.stringify(updatedCapsules));

      setCapsules(updatedCapsules);

      Alert.alert(
        editingCapsuleId ? "Capsule Updated!" : "Time Capsule Created!",
        editingCapsuleId
          ? "Your time capsule has been successfully updated."
          : "Your message and selected memories have been safely stored for the future.",
      );

      setTitle("");
      setMessage("");
      setOpeningDate(null);
      setSelectedMemoryIds([]);
      setEditingCapsuleId(null);
    } catch (error) {
      console.error("Error saving capsule:", error);
      Alert.alert("Error", "Could not save your time capsule.");
    } finally {
      operationLock.current = false;
      setSaving(false);
    }
  };

  const visibleCapsules = capsules.filter(
    (c) =>
      (filter === "all" ||
        getCapsuleStatus(c, currentTime.getTime()) === filter) &&
      c.title.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <SafeAreaView style={styles.container}>
      <AuroraBackground />
      <StatusBar barStyle="light-content" backgroundColor="#070514" />

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 22,
          paddingTop: 25,
          paddingBottom: 120,
        }}
      >
        <Text style={styles.eyebrow}>YOUR FUTURE, SEALED</Text>
        <Text style={styles.heading}>Time Capsules </Text>

        <Text style={styles.subtitle}>
          Send a message and memories to your future self.
        </Text>
        {!storageHealthy && (
          <View style={styles.storageWarning}>
            <Text style={styles.storageWarningText}>
              Saved capsule data needs attention. Editing is temporarily
              disabled to protect your memories.
            </Text>
          </View>
        )}

        <GlassCard style={styles.form} padding={20}>
          <Text style={styles.formHeading}>
            {editingCapsuleId ? "Edit your capsule" : "Create a new capsule"}
          </Text>
          <Text style={styles.label}>Capsule Title</Text>

          <TextInput
            style={styles.input}
            placeholder="e.g. Open on my birthday"
            placeholderTextColor="#9A97B8"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Your Future Message</Text>

          <TextInput
            style={[styles.input, styles.messageInput]}
            placeholder="Write something for your future self..."
            placeholderTextColor="#9A97B8"
            multiline
            textAlignVertical="top"
            value={message}
            onChangeText={setMessage}
          />

          <Text style={styles.label}>Opening Date</Text>

          <Pressable style={styles.input} onPress={openDatePicker}>
            <Text
              style={openingDate ? styles.dateText : styles.placeholderText}
            >
              {openingDate ? formatDate(openingDate) : "Select a future date"}
            </Text>
          </Pressable>

          <Modal
            visible={showDatePicker}
            transparent
            animationType="fade"
            onRequestClose={() => setShowDatePicker(false)}
          >
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                padding: 18,
                backgroundColor: "rgba(0,0,0,0.75)",
              }}
            >
              <View
                style={{
                  backgroundColor: "rgb(15, 13, 31)",
                  borderRadius: 20,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: "#51486d",
                }}
              >
                <Text style={[styles.formHeading, { textAlign: "center" }]}>
                  Choose opening date
                </Text>
                {calendarMonth && (
                  <>
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginVertical: 12,
                      }}
                    >
                      {[-12, -1].map((n) => (
                        <Pressable
                          key={n}
                          accessibilityRole="button"
                          accessibilityLabel={
                            n === -12 ? "Previous year" : "Previous month"
                          }
                          onPress={() => shiftCalendar(n)}
                          style={{ padding: 8 }}
                        >
                          <Text style={styles.dateText}>
                            {n === -12 ? "«" : "‹"}
                          </Text>
                        </Pressable>
                      ))}
                      <Text style={styles.dateText}>
                        {calendarMonth.toLocaleDateString("en-US", {
                          month: "long",
                          year: "numeric",
                        })}
                      </Text>
                      {[1, 12].map((n) => (
                        <Pressable
                          key={n}
                          accessibilityRole="button"
                          accessibilityLabel={
                            n === 12 ? "Next year" : "Next month"
                          }
                          onPress={() => shiftCalendar(n)}
                          style={{ padding: 8 }}
                        >
                          <Text style={styles.dateText}>
                            {n === 12 ? "»" : "›"}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                    <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                      {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                        <Text
                          key={day}
                          style={{
                            width: "14.2857%",
                            textAlign: "center",
                            color: "#B9A8FF",
                            paddingVertical: 6,
                          }}
                        >
                          {day}
                        </Text>
                      ))}
                      {calendarDays.map((day) => {
                        const inMonth =
                          day.getMonth() === calendarMonth.getMonth();
                        const disabled = !inMonth || day < getTomorrowStart();
                        const selected =
                          inMonth &&
                          draftDate &&
                          day.getTime() === draftDate.getTime();
                        return (
                          <Pressable
                            key={day.toISOString()}
                            disabled={disabled}
                            accessibilityRole="button"
                            accessibilityLabel={formatDate(day)}
                            accessibilityState={{
                              disabled,
                              selected: Boolean(selected),
                            }}
                            onPress={() => setDraftDate(day)}
                            style={{
                              width: "14.2857%",
                              minHeight: 42,
                              justifyContent: "center",
                              alignItems: "center",
                              borderRadius: 10,
                              backgroundColor: selected
                                ? "#9274fd"
                                : "transparent",
                            }}
                          >
                            <Text
                              style={{
                                color: disabled ? "#686482" : "#FFFFFF",
                                fontWeight: selected ? "bold" : "normal",
                              }}
                            >
                              {inMonth ? day.getDate() : ""}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                    <Text
                      style={[
                        styles.dateText,
                        { textAlign: "center", marginVertical: 12 },
                      ]}
                    >
                      {draftDate ? formatDate(draftDate) : "Choose a date"}
                    </Text>
                    <GradientButton
                      title="Confirm Date"
                      disabled={!draftDate || draftDate < getTomorrowStart()}
                      onPress={() => {
                        applyOpeningDate(draftDate);
                        setShowDatePicker(false);
                      }}
                    />
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setShowDatePicker(false)}
                      style={{ padding: 14 }}
                    >
                      <Text style={{ color: "#B9A8FF", textAlign: "center" }}>
                        Cancel
                      </Text>
                    </Pressable>
                  </>
                )}
              </View>
            </View>
          </Modal>

          <Text style={styles.label}>Select Memories to Include</Text>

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
                      {isSelected ? "✓" : ""}
                    </Text>
                  </View>

                  <View style={styles.memoryDetails}>
                    <Text style={styles.memoryTitle}>{memory.title}</Text>

                    <Text style={styles.memoryDate}>
                      {memory.date || "Saved memory"}
                    </Text>
                  </View>
                </Pressable>
              );
            })
          )}

          <Text style={styles.selectedCount}>
            {selectedMemoryIds.length} memories selected
          </Text>

          <GradientButton
            title={
              saving
                ? "Saving..."
                : editingCapsuleId
                  ? "Save Capsule Changes"
                  : "Create Time Capsule"
            }
            icon={editingCapsuleId ? "save-outline" : "add-circle-outline"}
            onPress={handleSave}
            disabled={saving || !storageHealthy}
            style={styles.primaryAction}
          />
          {editingCapsuleId && (
            <Pressable
              style={styles.cancelEditButton}
              onPress={cancelCapsuleEdit}
            >
              <Text style={styles.cancelEditButtonText}>Cancel Editing</Text>
            </Pressable>
          )}
        </GlassCard>

        <Text style={styles.sectionTitle}>
          Your Capsules ({capsules.length})
        </Text>

        <TextInput
          style={[styles.input, { marginBottom: 12 }]}
          placeholder="Search capsule titles"
          placeholderTextColor={COLORS.muted}
          value={query}
          onChangeText={setQuery}
        />
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 16,
          }}
        >
          {["all", "locked", "available", "opened"].map((status) => (
            <Pressable
              key={status}
              accessibilityRole="button"
              accessibilityState={{ selected: filter === status }}
              onPress={() => setFilter(status)}
              style={[
                styles.filterChip,
                filter === status && {
                  borderColor: COLORS.violet,
                  backgroundColor: COLORS.surfaceStrong,
                },
              ]}
            >
              <Text
                style={{
                  color:
                    status === "available"
                      ? COLORS.ready
                      : COLORS.textSecondary,
                  fontWeight: "600",
                }}
              >
                {status === "all"
                  ? "All"
                  : status[0].toUpperCase() + status.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>
        {!storageHealthy ? (
          <GradientButton
            title="Retry loading"
            variant="ghost"
            onPress={loadData}
          />
        ) : visibleCapsules.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>⌛</Text>
            <Text style={styles.emptyTitle}>
              {capsules.length ? "No matching capsules" : "No Capsules Yet"}
            </Text>
            <Text style={styles.emptyText}>
              {capsules.length
                ? "Try a different search or filter."
                : "Your future messages will appear here."}
            </Text>
          </View>
        ) : (
          visibleCapsules
            .slice()
            .reverse()
            .map((capsule) => (
              <GlassCard
                style={styles.capsuleCard}
                padding={18}
                key={capsule.id}
              >
                <Text style={styles.capsuleTitle}>{capsule.title}</Text>

                <Text style={styles.capsuleDate}>
                  Opens: {formatDate(new Date(capsule.openingDate))}
                </Text>

                <Text style={styles.capsuleMemoryCount}>
                  📸 {(capsule.memoryIds || []).length} memories included
                </Text>

                {getCapsuleStatus(capsule, currentTime.getTime()) !==
                "locked" ? (
                  <Animated.View
                    style={[
                      styles.openButtonAnimated,
                      !capsule.opened && {
                        transform: [
                          {
                            translateY: bounceAnim.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0, -5],
                            }),
                          },
                        ],
                      },
                    ]}
                  >
                    <GradientButton
                      title={
                        capsule.opened ? "View Opened Capsule" : "Open Capsule"
                      }
                      icon={
                        capsule.opened ? "lock-open-outline" : "gift-outline"
                      }
                      variant={capsule.opened ? "ghost" : "ready"}
                      onPress={() => handleOpenCapsule(capsule)}
                      style={styles.primaryAction}
                    />
                  </Animated.View>
                ) : (
                  <View style={styles.countdownContainer}>
                    <Text style={styles.lockedText}>🔒 Capsule Locked</Text>

                    <Text style={styles.countdownText}>
                      Opens in {getCapsuleCountdown(capsule.openingDate)}
                    </Text>
                  </View>
                )}

                <View style={styles.capsuleActions}>
                  {!capsule.opened && (
                    <Pressable
                      style={styles.editCapsuleButton}
                      onPress={() => handleEditCapsule(capsule)}
                    >
                      <Ionicons name="create-outline" size={16} color={COLORS.violetLight}/>
                      <Text style={styles.editCapsuleButtonText}> Edit</Text>
                    </Pressable>
                  )}

                  <Pressable
                    style={styles.deleteCapsuleButton}
                    onPress={() => handleDeleteCapsule(capsule)}
                  >
                    <Ionicons name="trash-outline" size={16} color={COLORS.danger}/>
                    <Text style={styles.deleteCapsuleButtonText}> Delete
                    </Text>
                  </Pressable>
                </View>
              </GlassCard>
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
            {isOpening ? (
              <View style={styles.openingCelebration}>
                <Animated.Text
                  style={[
                    styles.chestIcon,
                    {
                      transform: [
                        {
                          rotate: chestAnim.interpolate({
                            inputRange: [0, 0.35, 0.7, 1, 1.12],
                            outputRange: [
                              "0deg",
                              "-12deg",
                              "10deg",
                              "-4deg",
                              "0deg",
                            ],
                          }),
                        },
                        {
                          scale: chestAnim.interpolate({
                            inputRange: [0, 1, 1.12],
                            outputRange: [0.75, 1.18, 1.28],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  🎁
                </Animated.Text>

                <Animated.Text
                  style={[
                    styles.celebrationIcon,
                    {
                      opacity: celebrationAnim,
                      transform: [
                        {
                          scale: celebrationAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.4, 1],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  ✨ 🎉 ✨
                </Animated.Text>

                <Text style={styles.modalHeading}>
                  Your capsule is opening!
                </Text>

                <Text style={styles.openingCaption}>
                  A little surprise from your past is waiting...
                </Text>
              </View>
            ) : (
              <>
                <Text style={styles.modalIcon}>🎉</Text>
                <Text style={styles.modalHeading}>Your Time Capsule!</Text>
              </>
            )}

            {selectedCapsule && !isOpening && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.modalTitle}>{selectedCapsule.title}</Text>

                <Text style={styles.modalLabel}>Your Future Message</Text>

                <Text style={styles.modalMessage}>
                  {selectedCapsule.message}
                </Text>

                <Text style={styles.modalLabel}>Memories Inside</Text>

                {memories.filter((memory) =>
                  (selectedCapsule.memoryIds || []).includes(memory.id),
                ).length === 0 ? (
                  <Text style={styles.modalMessage}>
                    No memories were included in this capsule.
                  </Text>
                ) : (
                  memories
                    .filter((memory) =>
                      (selectedCapsule.memoryIds || []).includes(memory.id),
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

            {!isOpening && (
              <Pressable
                style={styles.closeButton}
                onPress={() => setSelectedCapsule(null)}
              >
                <Text style={styles.closeButtonText}>Close Capsule</Text>
              </Pressable>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#070514",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 25,
  },
  eyebrow: {
    color: COLORS.violetLight,//"#4FD8F0",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2.2,
    marginBottom: 8,
  },
  formHeading: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 5,
  },
  primaryAction: { marginTop: 18 },
  storageWarning: {
    marginTop: 16,
    padding: 13,
    borderRadius: 12,
    backgroundColor: "rgba(255,122,144,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,122,144,0.35)",
  },
  storageWarningText: { color: "#FFB2C0", fontSize: 12, lineHeight: 18 },
  heading: {
    color: "#FFFFFF",
    fontSize: FONTS.display,
    fontWeight: '800',
  },
  subtitle: {
    color: "#4FD8F0",
    fontSize: 14,
    marginTop: 8,
  },
  form: {
    marginTop: 22,
    marginBottom: 28,
  },
  label: {
    color: "#B9A8FF",
    fontSize: 15,
    fontWeight: "600",
    marginTop: 17,
    marginBottom: 9,
  },
  formCard: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "rgba(255,255,255,0.16)",
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
    marginBottom: 30,
  },
  inputLabel: {
    color: "#B9A8FF",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 9,
    marginTop: 15,
  },
  input: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "rgba(255,255,255,0.16)",
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    color: "#FFFFFF",
    fontSize: 15,
  },
  messageInput: {
    height: 125,
  },
  placeholderText: {
    color: "#9A97B8",
    fontSize: 15,
  },
  dateText: {
    color: "#FFFFFF",
    fontSize: 15,
  },
  selectionHint: {
    color: "#9A97B8",
    fontSize: 13,
    marginBottom: 10,
  },
  noMemories: {
    backgroundColor: "rgba(255,255,255,0.08)",
    padding: 15,
    borderRadius: 12,
  },
  noMemoriesText: {
    color: "#9A97B8",
    fontSize: 13,
  },
  memoryOption: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "rgba(255,255,255,0.16)",
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
    marginBottom: 9,
  },
  selectedMemoryOption: {
    borderColor: "#8B6BFF",
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  memoryCheckbox: {
    width: 23,
    height: 23,
    borderWidth: 1.5,
    borderColor: "#8B6BFF",
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  checkboxText: {
    color: "#B9A8FF",
    fontSize: 16,
    fontWeight: "bold",
  },
  memoryDetails: {
    flex: 1,
  },
  memoryTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  memoryDate: {
    color: "#9A97B8",
    fontSize: 12,
    marginTop: 5,
  },
  selectedCount: {
    color: "#8B6BFF",
    fontSize: 13,
    marginTop: 8,
  },
  saveButton: {
    backgroundColor: "#7C5CFF",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    padding: 17,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 28,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
  emptyCard: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 15,
    padding: 25,
    alignItems: "center",
    marginBottom: 25,
  },
  emptyIcon: {
    fontSize: 40,
  },
  emptyTitle: {
    color: "#B9A8FF",
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 12,
  },
  emptyText: {
    color: "#9A97B8",
    fontSize: 13,
    marginTop: 8,
    textAlign: "center",
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    backgroundColor: COLORS.surface,
  },
  capsuleCard: { marginBottom: 16 },
  capsuleTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  capsuleDate: {
    color: "#C4C0E0",
    fontSize: 13,
    marginTop: 10,
  },
  capsuleMemoryCount: {
    color: "#C4C0E0",
    fontSize: 13,
    marginTop: 10,
  },

  capsuleActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 16,
  },

  editCapsuleButton: {
    flex: 1,
    flexDirection: "row",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(139, 107, 255, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(167, 139, 250, 0.35)",
  },

  editCapsuleButtonText: {
    color: "#C4B5FD",
    fontSize: 14,
    fontWeight: "600",
  },

  deleteCapsuleButton: {
    flex: 1,
    flexDirection: "row",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 75, 105, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(255, 100, 120, 0.30)",
  },

  deleteCapsuleButtonText: {
    color: "#FF9BAE",
    fontSize: 14,
    fontWeight: "600",
  },

  cancelEditButton: {
    marginTop: 12,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
  },

  cancelEditButtonText: {
    color: "#C4C0E0",
    fontSize: 14,
    fontWeight: "600",
  },

  countdownContainer: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(139, 107, 255, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(139, 107, 255, 0.18)",
  },

  countdownText: {
    color: "#C4B5FD",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 5,
    letterSpacing: 0.3,
  },
  lockedText: {
    color: "#8B6BFF",
    fontSize: 12,
    marginTop: 12,
  },
  openButtonAnimated: {
    marginTop: 15,
  },
  openButton: {
    backgroundColor: "#7C5CFF",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  openButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: 20,
    padding: 22,
    maxHeight: "85%",
  },
  openingCelebration: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 34,
  },
  chestIcon: {
    fontSize: 76,
    textAlign: "center",
  },
  celebrationIcon: {
    fontSize: 30,
    marginTop: 14,
  },
  openingCaption: {
    color: "#C4C0E0",
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
  },
  modalIcon: {
    fontSize: 42,
    textAlign: "center",
  },
  modalHeading: {
    color: "#B9A8FF",
    fontSize: 23,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 12,
  },
  modalTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },
  modalLabel: {
    color: "#B9A8FF",
    fontSize: 15,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 8,
  },
  modalMessage: {
    color: "#FFFFFF",
    fontSize: 15,
    lineHeight: 23,
  },
  modalMemoryCard: {
    backgroundColor: "rgba(7,5,20,0.55)",
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
  },
  modalMemoryTitle: {
    color: "#B9A8FF",
    fontSize: 16,
    fontWeight: "bold",
  },
  modalMemoryDate: {
    color: "#9A97B8",
    fontSize: 12,
    marginTop: 5,
  },
  modalMemoryStory: {
    color: "#FFFFFF",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
  },
  closeButton: {
    backgroundColor: "#7C5CFF",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },
  closeButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
});
