import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

import { CheckIcon, LockIcon } from "@/ui/icons";
import useReduceMotion from "@/ui/useReduceMotion";
import { colors, paperShadow, textStyles } from "@/theme";

type PlantedToastProps = {
  onHidden: () => void;
};

const visibleForMs = 4000;

/** "Sketch planted" confirmation after planting (2.7). Hides by itself. */
const PlantedToast = ({ onHidden }: PlantedToastProps) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    const fade = reduceMotion ? 0 : 250;
    const animation = Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: fade, useNativeDriver: true }),
      Animated.delay(visibleForMs),
      Animated.timing(opacity, { toValue: 0, duration: fade, useNativeDriver: true }),
    ]);

    animation.start(({ finished }) => finished && onHidden());

    return () => animation.stop();
  }, [opacity, reduceMotion, onHidden]);

  return (
    <Animated.View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.root, { opacity }]}
    >
      <View style={styles.badge}>
        <CheckIcon color={colors.cream} />
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>Sketch planted</Text>
        <View style={styles.subtitleRow}>
          <LockIcon size={12} color={colors.inkMuted} />
          <Text style={styles.subtitle}>Growing. It blooms in your weekly present.</Text>
        </View>
      </View>
    </Animated.View>
  );
};

export default PlantedToast;

const styles = StyleSheet.create({
  root: {
    ...paperShadow,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: colors.card,
  },
  badge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
  },
  text: {
    flex: 1,
  },
  title: {
    ...textStyles.body,
    fontSize: 18,
    color: colors.ink,
  },
  subtitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 2,
  },
  subtitle: {
    ...textStyles.caption,
    flexShrink: 1,
    color: colors.inkMuted,
  },
});
