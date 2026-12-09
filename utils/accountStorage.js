import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMemo } from "react";
import { auth } from "../services/firebase";
import { readList, writeLists } from "../services/vaultService";
import { store, loaded, request } from "../features/store";
export function useAccountStorage() {
  const uid = auth?.currentUser?.uid;
  return useMemo(() => {
    const baselines = {};
    const key = (name) => {
      if (!uid || auth?.currentUser?.uid !== uid)
        throw new Error("Account session changed.");
      return `account:${uid}:${name}`;
    };
    const cloud = (name) => name === "memories" || name === "capsules";
    const report = (name, status, error) =>
      store.dispatch(request({ uid, name, status, error }));
    const publish = (name, result) => {
      baselines[name] = result;
      store.dispatch(loaded({ uid, name, records: result.records }));
    };
    const save = async (pairs) => {
      pairs.forEach(([name]) => key(name));
      if (pairs.some(([name]) => !cloud(name)))
        throw new Error("Unsupported mixed write");
      pairs.forEach(([name]) => report(name, "loading"));
      try {
        const results = await writeLists(uid, pairs, baselines);
        results.forEach((r) => publish(r.name, r));
      } catch (e) {
        pairs.forEach(([name]) => report(name, "failed", e.message));
        throw e;
      }
    };
    return {
      async getItem(name) {
        const localKey = key(name);
        if (!cloud(name)) return AsyncStorage.getItem(localKey);
        report(name, "loading");
        try {
          const result = await readList(uid, name);
          publish(name, result);
          return JSON.stringify(result.records);
        } catch (e) {
            console.log('[Firestore Error]', {
                collection: name,
                code: e.code,
                message: e.message,
            });

            report(name, 'failed', e.message);
            throw e;
            }
      },
      setItem(name, value) {
        return cloud(name)
          ? save([[name, value]])
          : AsyncStorage.setItem(key(name), value);
      },
      multiSet: save,
    };
  }, [uid]);
}
