
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Defs,
  RadialGradient,
  Stop,
  Rect,
} from 'react-native-svg';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { GRADIENTS, AURORA } from '../constants/theme';


function Glow({
  color,
  size,
  top,
  left,
  opacity,
  speed,
  scrollY,
}) {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: scrollY ? -scrollY.value * speed : 0,
      },
    ],
  }));

  const center = size / 2;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.glow,
        {
          top,
          left,
          width: size,
          height: size,
        },
        animatedStyle,
      ]}
    >
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient
            id={`aurora-${String(color).replace('#', '')}`}
            gradientUnits="userSpaceOnUse"
            cx={center}
            cy={center}
            r={center}
          >
            <Stop
              offset="0%"
              stopColor={color}
              stopOpacity={opacity}
            />
            <Stop
              offset="30%"
              stopColor={color}
              stopOpacity={opacity * 0.75}
            />
            <Stop
              offset="60%"
              stopColor={color}
              stopOpacity={opacity * 0.3}
            />
            <Stop
              offset="85%"
              stopColor={color}
              stopOpacity={opacity * 0.06}
            />
            <Stop
              offset="100%"
              stopColor={color}
              stopOpacity={0}
            />
          </RadialGradient>
        </Defs>

        <Rect
          x="0"
          y="0"
          width={size}
          height={size}
          fill={`url(#aurora-${String(color).replace('#', '')})`}
        />
      </Svg>
    </Animated.View>
  );
}

export default function AuroraBackground({ scrollY }) {
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <LinearGradient
        colors={GRADIENTS.background}
        style={StyleSheet.absoluteFill}
      />

      {AURORA.map((glow, index) => (
        <Glow
          key={index}
          {...glow}
          index={index}
          scrollY={scrollY}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  glow: {
    position: 'absolute',
  },
});
