
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { COLORS, RADII } from '../constants/theme';

export default function GlassCard({
  children,
  style,
  intensity = 35,
}) {
  return (
    <View style={[styles.wrapper, style]}>
      <BlurView
        intensity={intensity}
        tint="dark"
        style={styles.blur}
      >
        <View style={styles.content}>
          {children}
        </View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: RADII.large,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    backgroundColor: COLORS.surface,
  },
  blur: {
    width: '100%',
  },
  content: {
    padding: 20,
    backgroundColor: 'rgba(19, 31, 53, 0.30)',
  },
});
