import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { auth } from "./firebase";
import { reminderPlan } from "../utils/reminderPlan.js";
const channel = "capsule-reminders";
const key = (uid) => `account:${uid}:remindersEnabled`;
export const supported = Platform.OS === "android" || Platform.OS === "ios";
let queue = Promise.resolve();
export const reminderEnabled = async (uid) =>
  (await AsyncStorage.getItem(key(uid))) === "true";
if (supported)
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
export async function permission() {
  if (!supported) return false;
  const p = await Notifications.getPermissionsAsync();
  return (
    p.granted === true ||
    p.status === "granted" ||
    (Platform.OS === "ios" &&
      p.ios?.status != null &&
      p.ios.status === Notifications.IosAuthorizationStatus?.PROVISIONAL)
  );
}
export async function enableReminders(uid) {
  if (!supported || auth.currentUser?.uid !== uid) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(channel, {
        name: 'Capsule reminders',
        importance: Notifications.AndroidImportance.DEFAULT,
        sound: 'default',
        vibrationPattern: [0, 250, 250, 250],
        enableVibrate: true,
        enableLights: true,
        lightColor: '#8B6BFF',
        showBadge: false,
    });
    }
  if (!(await permission())) {
    const result = await Notifications.requestPermissionsAsync();
    if (!result.granted && result.status !== "granted" && !(await permission()))
      return false;
  }
  if (!(await permission()) || auth.currentUser?.uid !== uid) return false;
  await AsyncStorage.setItem(key(uid), "true");
  return true;
}
export async function disableReminders(uid) {
  await AsyncStorage.setItem(key(uid), "false");
  await syncReminders(uid, []);
}
export function syncReminders(uid, capsules) {
  if (!supported) return Promise.resolve(0);
  const task = queue
    .catch(() => {})
    .then(async () => {
      if ((auth.currentUser?.uid || null) !== uid) return 0;
      const enabled =
        uid && (await reminderEnabled(uid)) && (await permission());
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      // Null records mean cloud data is not yet available: preserve this account's existing reminders.
      const input =
        capsules === null && enabled
          ? scheduled.filter((x) => x.content?.data?.uid !== uid)
          : scheduled;
      const plan = reminderPlan(capsules || [], input, uid, enabled);
      for (const id of plan.cancel)
        await Notifications.cancelScheduledNotificationAsync(id);
      for (const event of plan.create) {
        if (auth.currentUser?.uid !== uid || !(await reminderEnabled(uid)))
          break;
        if (event.at <= Date.now()) continue;
        await Notifications.scheduleNotificationAsync({
          content: {
            title: "TimeCapsule reminder",
            body: "A time capsule is ready to open. Sign in to view it.",
            data: {
              kind: "timecapsule-reminder",
              uid,
              capsuleId: event.capsuleId,
              at: event.at,
            },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: new Date(event.at),
            ...(Platform.OS === "android" ? { channelId: channel } : {}),
          },
        });
      }
      return (await Notifications.getAllScheduledNotificationsAsync()).filter(
        (x) =>
          x.content?.data?.kind === "timecapsule-reminder" &&
          x.content.data.uid === uid,
      ).length;
    });
  queue = task;
  return task;
}
