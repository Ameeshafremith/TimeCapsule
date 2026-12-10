import React, { useState, useCallback } from "react";
import { Text, Switch, View, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { auth } from "../services/firebase";
import { readList } from "../services/vaultService";
import {
  supported,
  reminderEnabled,
  permission,
  enableReminders,
  disableReminders,
  syncReminders,
} from "../services/reminders";
import GlassCard from "./GlassCard";
import GradientButton from "./GradientButton";
import { COLORS } from "../constants/theme";
export default function ReminderSettings() {
  const uid = auth.currentUser?.uid;
  const [enabled, setEnabled] = useState(false),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState("");
  useFocusEffect(
    useCallback(() => {
      let live = true;
      if (uid && supported)
        Promise.all([reminderEnabled(uid), permission()])
          .then(([e, p]) => {
            if (live) {
              setEnabled(e);
              setStatus(
                e && !p ? "Notifications blocked in device settings." : "",
              );
            }
          })
          .catch(() => {
            if (live) setStatus("Could not load reminder settings.");
          });
      return () => {
        live = false;
      };
    }, [uid]),
  );
  const change = async (value) => {
    setBusy(true);
    let phase = "notification permission";
    try {
      if (value) {
        if (!(await enableReminders(uid))) {
          setEnabled(false);
          setStatus("Allow notifications in device settings and try again.");
          return;
        }
        setEnabled(true);
        phase = "loading capsules";
        const r = await readList(uid, "capsules");
        phase = "scheduling reminders";
        const count = await syncReminders(uid, r.records);
        setStatus(`${count} upcoming reminder(s) scheduled.`);
      } else {
        phase = "cancelling reminders";
        await disableReminders(uid);
        setEnabled(false);
        setStatus("Reminders disabled.");
      }
    } catch (e) {
      console.warn(`Reminder error (${phase}):`, e?.message || String(e));
      const saved = await reminderEnabled(uid).catch(() => false);
      setEnabled(saved);
      setStatus(
        `${phase} failed: ${e?.message || String(e)}. ${saved ? "Preference saved; refresh to retry." : "Check device permissions and retry."}`,
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <GlassCard style={{ marginTop: 24 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text style={{ color: COLORS.text, fontWeight: "700", fontSize: 17 }}>
          Capsule reminders
        </Text>
        <Switch
          value={enabled}
          disabled={busy || !supported}
          onValueChange={change}
          trackColor={{ true: COLORS.violet, false: COLORS.surfaceStrong }}
        />
      </View>
      <Text style={{ color: COLORS.textSecondary, marginVertical: 10 }}>
        Receive a private device notification when a capsule is ready to open.
      </Text>
      {!supported ? (
        <Text style={{ color: COLORS.muted }}>
          Available on Android and iOS.
        </Text>
      ) : (
        <>
          <Text style={{ color: COLORS.muted, marginBottom: 10 }}>
            {status || "Reminders are optional and stored on this device."}
          </Text>
          <GradientButton
            title="Refresh reminders"
            icon="refresh-outline"
            onPress={() => {
              if (!busy && enabled) change(true);
            }}
          />
        </>
      )}
    </GlassCard>
  );
}
