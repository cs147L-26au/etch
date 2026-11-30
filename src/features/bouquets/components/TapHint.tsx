import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";

import MonoLabel from "@/ui/MonoLabel";
import useReduceMotion from "@/ui/useReduceMotion";
import { colors, radii } from "@/theme";

type TapHintProps = {
  label: string;
};

/**
 * A small tooltip that fades in and floats gently, pointing down at what to tap
 * ("Tap to view sketches"). With Reduce Motion it just appears.
 */
const TapHint = ({ label }: TapHintProps) => {
  const reduceMotion = useReduceMotion();
  const appear = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      appear.setValue(1);

      return;
    }

    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 900, easing: ease, useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 900, easing: ease, useNativeDriver: true }),
      ]),
    );

    Animated.timing(appear, { toValue: 1, duration: 400, delay: 700, useNativeDriver: true }).start();
    loop.start();

    return () => loop.stop();
  }, [appear, float, reduceMotion]);

  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -5] });

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.root, { opacity: appear, transform: [{ translateY }] }]}
    >
      <View style={styles.bubble}>
        <MonoLabel size="small" color={colors.cream}>
          {label}
        </MonoLabel>
      </View>
      <View style={styles.pointer} />
    </Animated.View>
  );
};

export default TapHint;

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
  },
  bubble: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
  },
  // A small triangle under the bubble, made from borders.
  pointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 7,
    borderLeftColor: colors.transparent,
    borderRightColor: colors.transparent,
    borderTopColor: colors.ink,
  },
});
