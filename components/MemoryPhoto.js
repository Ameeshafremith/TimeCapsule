import React, { useState, useEffect } from "react";
import { Image, Text, Pressable, ActivityIndicator, View } from "react-native";
import { auth } from "../services/firebase";
import { readPhoto } from "../services/mediaService";
import { COLORS } from "../constants/theme";
export default function MemoryPhoto({ photo, uri }) {
  const uid = auth?.currentUser?.uid;
  const [result, setResult] = useState(null),
    [retry, setRetry] = useState(0);
  const key = `${uid}/${photo?.id}/${retry}`;
  useEffect(() => {
    let active = true;
    if (!uri && photo) {
      readPhoto(uid, photo)
        .then((value) => {
          if (active) setResult({ key, value });
        })
        .catch(() => {
          if (active) setResult({ key, error: true });
        });
    }
    return () => {
      active = false;
    };
  }, [key, uri]);
  if (!photo && !uri) return null;
  const current = result?.key === key ? result : null;
  return (
    <View style={{ marginVertical: 12 }}>
      {uri || current?.value ? (
        <Image
          accessibilityLabel="Memory photo"
          source={{ uri: uri || current.value }}
          style={{
            width: "100%",
            height: 210,
            borderRadius: 14,
            backgroundColor: COLORS.surface,
          }}
          resizeMode="contain"
        />
      ) : current?.error ? (
        <Pressable onPress={() => setRetry((v) => v + 1)}>
          <Text style={{ color: COLORS.violetLight }}>
            Photo unavailable. Tap to retry.
          </Text>
        </Pressable>
      ) : (
        <ActivityIndicator color={COLORS.violetLight} />
      )}
    </View>
  );
}
