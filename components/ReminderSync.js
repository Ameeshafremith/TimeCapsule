import { useEffect } from "react";
import { AppState } from "react-native";
import { useSelector } from "react-redux";
import { syncReminders } from "../services/reminders";
import { readList } from "../services/vaultService";
export default function ReminderSync({ uid }) {
  const capsules = useSelector((s) =>
    s.vault.uid === uid ? s.vault.records.capsules : undefined,
  );
  useEffect(() => {
    syncReminders(uid, capsules ?? null).catch((e) =>
      console.warn("Reminder sync:", e.message),
    );
  }, [uid, capsules]);
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      if (!uid) return;
      try {
        const result = await readList(uid, "capsules");
        if (active) await syncReminders(uid, result.records);
      } catch (e) {
        console.warn("Reminder refresh:", e.message);
      }
    };
    refresh();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => {
      active = false;
      sub.remove();
    };
  }, [uid]);
  return null;
}
