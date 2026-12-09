import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getFirestore,
  doc,
  collection,
  getDocsFromServer,
  getDocFromServer,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import { app, auth } from "./firebase";
import { parseCapsules } from "../utils/capsuleLifecycle";
import { parseMemoryRecords } from "../utils/memoryStorage";
const db = app ? getFirestore(app) : null;
const names = ["memories", "capsules"];
const check = (uid) => {
  if (!uid || auth?.currentUser?.uid !== uid)
    throw new Error("Account session changed.");
};
const root = (uid) => doc(db, "users", uid);
const meta = (uid, name) => doc(db, "users", uid, "vaultMeta", name);
const record = (uid, name, id) => doc(db, "users", uid, name, id);
const parse = (name, raw) =>
  (name === "memories" ? parseMemoryRecords : parseCapsules)(raw);
const validate = (name, raw) => {
  const rows = parse(name, raw);
  if (rows.some((r) => r.id.includes("/") || r.id === "." || r.id === ".."))
    throw new Error("Invalid document ID");
  return name === "capsules"
    ? rows.map((r) => ({
        ...r,
        opened: r.opened === true,
        memoryIds: r.memoryIds || [],
      }))
    : rows;
};
const revision = (snap) => (snap.exists() ? snap.data().revision : 0);
const initializing = new Map();
export async function initializeVault(uid) {
  check(uid);
  if (!initializing.has(uid)) {
    const pending = initializeOnce(uid).finally(() => {
      if (initializing.get(uid) === pending) initializing.delete(uid);
    });
    initializing.set(uid, pending);
  }
  await initializing.get(uid);
  check(uid);
}
async function initializeOnce(uid) {
  check(uid);
  const marker = meta(uid, "migration");
  if ((await getDocFromServer(marker)).exists()) return;
  const lists = await Promise.all(
    names.map(async (name) =>
      validate(name, await AsyncStorage.getItem(`account:${uid}:${name}`)),
    ),
  );
  if (lists.flat().length > 450)
    throw new Error(
      "Too many local records for automatic migration. Local data retained.",
    );
  const user = auth.currentUser;
  try {
    await runTransaction(db, async (tx) => {
      check(uid);
      const done = await tx.get(marker);
      const profile = await tx.get(root(uid));
      const metas = await Promise.all(
        names.map((name) => tx.get(meta(uid, name))),
      );
      if (done.exists()) return;
      if (metas.some((s) => s.exists()))
        throw new Error("Existing cloud data requires manual migration.");
      const existing = await Promise.all(
        names.flatMap((name, i) =>
          lists[i].map((r) => tx.get(record(uid, name, r.id))),
        ),
      );
      if (existing.some((s) => s.exists()))
        throw new Error("Cloud record conflict; local data retained.");
      check(uid);
      if (!profile.exists())
        tx.set(root(uid), {
          displayName: user.displayName || "",
          email: user.email || "",
          createdAt: serverTimestamp(),
        });
      names.forEach((name, i) => {
        lists[i].forEach((r) => tx.set(record(uid, name, r.id), r));
        tx.set(meta(uid, name), { revision: 1 });
      });
      tx.set(marker, { completedAt: serverTimestamp() });
    });
  } catch (error) {
    // Another device may have completed the atomic migration first.
    if (error.code !== "already-exists" && error.code !== "aborted")
      throw error;
    check(uid);
    if (!(await getDocFromServer(marker)).exists()) throw error;
  }
}
export async function readList(uid, name) {
  check(uid);
  await initializeVault(uid);
  for (let attempt = 0; attempt < 3; attempt++) {
    const before = revision(await getDocFromServer(meta(uid, name)));
    const snap = await getDocsFromServer(collection(db, "users", uid, name));
    const after = revision(await getDocFromServer(meta(uid, name)));
    check(uid);
    if (before === after) {
      const rows = snap.docs.map((d) => {
        const r = d.data();
        if (r.id !== d.id) throw new Error("Document ID mismatch");
        return r;
      });
      rows.sort((a, b) =>
        String(a.createdAt || a.id).localeCompare(String(b.createdAt || b.id)),
      );
      return { revision: after, records: validate(name, JSON.stringify(rows)) };
    }
  }
  throw new Error("Cloud data changed. Retry.");
}
export async function writeLists(uid, changes, baselines) {
  check(uid);
  const updates = changes.map(([name, raw]) => {
    const base = baselines[name];
    if (!base) throw new Error("Refresh records before saving.");
    const rows = validate(name, raw);
    const old = new Map(base.records.map((r) => [r.id, r]));
    const next = new Map(rows.map((r) => [r.id, r]));
    return {
      name,
      base,
      rows,
      removed: [...old.keys()].filter((id) => !next.has(id)),
      changed: rows.filter(
        (r) => JSON.stringify(old.get(r.id)) !== JSON.stringify(r),
      ),
    };
  });
  if (
    updates.reduce((n, u) => n + u.removed.length + u.changed.length + 1, 0) >
    450
  )
    throw new Error("Too many changes.");
  await runTransaction(db, async (tx) => {
    check(uid);
    const snapshots = await Promise.all(
      names.map((name) => tx.get(meta(uid, name))),
    );
    // Also guard the other collection when it was read for link validation.
    names.forEach((name, i) => {
      if (
        baselines[name] &&
        revision(snapshots[i]) !== baselines[name].revision
      )
        throw new Error("Cloud data changed. Refresh and retry.");
    });
    check(uid);
    updates.forEach((u) => {
      u.removed.forEach((id) => tx.delete(record(uid, u.name, id)));
      u.changed.forEach((r) => tx.set(record(uid, u.name, r.id), r));
      tx.set(meta(uid, u.name), { revision: u.base.revision + 1 });
    });
  });
  return updates.map((u) => ({
    name: u.name,
    records: u.rows,
    revision: u.base.revision + 1,
  }));
}
