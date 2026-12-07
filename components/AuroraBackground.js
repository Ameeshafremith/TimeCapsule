import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { GRADIENTS, AURORA } from '../constants/theme';

// A soft glow made from stacked circles (works on every device, no blur needed)
function Glow({ color, size, top, left, opacity, speed, scrollY }) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: scrollY ? -scrollY.value * speed : 0 }],
  }));

  const rings = [1, 0.8, 0.6, 0.4];

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { position: 'absolute', top, left, width: size, height: size },
        style,
      ]}
    >
      {rings.map((scale) => (
        <View
          key={scale}
          style={{
            position: 'absolute',
            width: size * scale,
            height: size * scale,
            borderRadius: (size * scale) / 2,
            top: (size - size * scale) / 2,
            left: (size - size * scale) / 2,
            backgroundColor: color,
            opacity: opacity / rings.length,
          }}
        />
      ))}
    </Animated.View>
  );
}

// scrollY (optional): a Reanimated shared value that drives the parallax.
export default function AuroraBackground({ scrollY }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={GRADIENTS.background} style={StyleSheet.absoluteFill} />
      {AURORA.map((glow, index) => (
        <Glow key={index} {...glow} scrollY={scrollY} />
      ))}
    </View>
  );
}
