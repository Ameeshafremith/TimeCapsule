import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, AccessibilityInfo } from "react-native";
import { useRoute, useIsFocused } from "@react-navigation/native";
const visited = new Set();
export function useReducedMotion() {
  const [reduce, setReduce] = useState(true);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      if (live) setReduce(v);
    });
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduce,
    );
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return reduce;
}
export function useEntrance() {
  const route = useRoute();
  const focused = useIsFocused();
  const [play] = useState(() => !visited.has(route.key));
  const [motion, setMotion] = useState(null);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      if (live) setMotion(!v);
    });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", (v) =>
      setMotion(!v),
    );
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (focused && motion !== null && !visited.has(route.key)) {
      visited.add(route.key);
      setStarted(true);
    }
  }, [focused, motion, route.key]);
  return play && started && motion === true;
}
export function EntranceLayer({ children, index = 0, play = false, style }) {
  const progress = useRef(new Animated.Value(1)).current;
  const ran = useRef(false);
  useEffect(() => {
    if (!play) {
      progress.stopAnimation();
      progress.setValue(1);
      return;
    }
    if (ran.current) return;
    ran.current = true;
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 360,
      delay: Math.min(index, 5) * 45,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [play, index, progress]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [index === 0 ? 8 : 18, 0],
              }),
            },
            {
              scale: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0.99, 1],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
