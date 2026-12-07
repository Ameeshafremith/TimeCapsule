import React, { useRef } from 'react';
import { Text, Pressable, StyleSheet, Animated, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, GRADIENTS, RADII, SHADOWS } from '../constants/theme';

// variants: 'action' (violet -> magenta, default), 'ready' (amber), 'ghost' (outlined glass)
export default function GradientButton({
  title,
  onPress,
  variant = 'action',
  icon,
  disabled = false,
  style,
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (to) =>
    Animated.spring(scale, { toValue: to, friction: 5, tension: 120, useNativeDriver: true }).start();

  const isReady = variant === 'ready';
  const isGhost = variant === 'ghost';
  const textColor = isReady ? '#2A1A00' : COLORS.white;

  const label = (
    <View style={styles.row}>
      {icon ? <Ionicons name={icon} size={20} color={textColor} style={styles.icon} /> : null}
      <Text style={[styles.text, { color: textColor }]}>{title}</Text>
    </View>
  );

  return (
    <Animated.View
      style={[
        styles.container,
        !isGhost && SHADOWS.action,
        { transform: [{ scale }] },
        disabled && styles.disabled,
        style,
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => animate(0.96)}
        onPressOut={() => animate(1)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={title}
        style={styles.pressable}
      >
        {isGhost ? (
          <View style={[styles.inner, styles.ghost]}>{label}</View>
        ) : (
          <LinearGradient
            colors={isReady ? GRADIENTS.ready : GRADIENTS.action}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.inner, styles.solidBorder]}
          >
            {label}
          </LinearGradient>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { 
    borderRadius: RADII.medium 
  },

  pressable: { 
    borderRadius: RADII.medium, 
    overflow: 'hidden' 
  },

  inner: {
    minHeight: 54,
    paddingHorizontal: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADII.medium,
  },

  // thin light border so the button edge is clearly visible on dark glass
  solidBorder: { 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.35)' 
  },

  ghost: {
    borderWidth: 1.5,
    borderColor: COLORS.violetLight,
    backgroundColor: 'rgba(139,107,255,0.14)',
  },

  row: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },

  icon: { 
    marginRight: 8 
  },

  text: { 
    fontSize: 16, 
    fontWeight: '800', 
    letterSpacing: 0.3 
  },

  disabled: { 
    opacity: 0.5 
  },
  
});
