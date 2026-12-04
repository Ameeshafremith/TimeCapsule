
import React, { useRef } from 'react';

import {
  Text,
  Pressable,
  StyleSheet,
  Animated,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';

import {
  COLORS,
  GRADIENTS,
  RADII,
  SHADOWS,
} from '../constants/theme';

export default function GradientButton({
  title,
  onPress,
  variant = 'gold',
  disabled = false,
  style,
  textStyle,
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const colors =
    variant === 'primary'
      ? GRADIENTS.primary
      : GRADIENTS.gold;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 4,
      tension: 100,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.container,
        variant === 'primary' ? SHADOWS.violet : SHADOWS.gold,
        { transform: [{ scale }] },
        style,
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={styles.pressable}
      >
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.gradient,
            disabled && styles.disabled,
          ]}
        >
          <Text style={[styles.text, textStyle]}>
            {title}
          </Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADII.medium,
  },
  pressable: {
    borderRadius: RADII.medium,
    overflow: 'hidden',
  },
  gradient: {
    minHeight: 56,
    paddingHorizontal: 22,
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: COLORS.background,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  disabled: {
    opacity: 0.5,
  },
});
