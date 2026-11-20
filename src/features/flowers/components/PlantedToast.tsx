import { useCallback, useEffect, useMemo, useRef } from "react";
import { Animated, PanResponder, StyleSheet, Text, View } from "react-native";

import { CheckIcon, LockIcon } from "@/ui/icons";
import useReduceMotion from "@/ui/useReduceMotion";
import { colors, paperShadow, textStyles } from "@/theme";

type PlantedToastProps = {
  onHidden: () => void;
};

const visibleForMs = 4000;
// A sideways drag this far (or a quick flick) dismisses the toast.
const swipeDistance = 80;
const swipeVelocity = 0.5;
const offScreen = 500;

/**
 * "Sketch planted" confirmation after planting (2.7). Hides by itself, or when the
 * user swipes it sideways. Screen readers get a "Dismiss" action instead of the swipe.
 */
const PlantedToast = ({ onHidden }: PlantedToastProps) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const autoHide = useRef<Animated.CompositeAnimation | null>(null);
  const hidden = useRef(false);
  const reduceMotion = useReduceMotion();
  const fade = reduceMotion ? 0 : 250;

  const finish = useCallback(() => {
    if (!hidden.current) {
      hidden.current = true;
      onHidden();
    }
  }, [onHidden]);

  // Slides the toast out toward `direction` (1 = right, -1 = left) and fades it.
  const dismiss = useCallback(
    (direction: number) => {
      autoHide.current?.stop();
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: direction * offScreen,
          duration: fade,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, { toValue: 0, duration: fade, useNativeDriver: true }),
      ]).start(finish);
    },
    [fade, finish, opacity, translateX],
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        // Only horizontal drags: a vertical scroll of the list stays a scroll.
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 8 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
        onPanResponderGrant: () => {
          // Grabbed while fading in or out: hold it fully visible while it is dragged.
          autoHide.current?.stop();
          opacity.setValue(1);
        },
        onPanResponderMove: (_, gesture) => translateX.setValue(gesture.dx),
        onPanResponderRelease: (_, gesture) => {
          if (Math.abs(gesture.dx) > swipeDistance || Math.abs(gesture.vx) > swipeVelocity) {
            dismiss(Math.sign(gesture.dx || gesture.vx));
          } else {
            // Not far enough: spring back, then hide after a short pause as usual.
            Animated.sequence([
              Animated.spring(translateX, { toValue: 0, useNativeDriver: true }),
              Animated.delay(visibleForMs / 2),
              Animated.timing(opacity, { toValue: 0, duration: fade, useNativeDriver: true }),
            ]).start(({ finished }) => finished && finish());
          }
        },
        onPanResponderTerminate: () =>
          Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start(),
      }),
    [dismiss, fade, finish, opacity, translateX],
  );

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: fade, useNativeDriver: true }),
      Animated.delay(visibleForMs),
      Animated.timing(opacity, { toValue: 0, duration: fade, useNativeDriver: true }),
    ]);

    autoHide.current = animation;
    animation.start(({ finished }) => finished && finish());

    return () => animation.stop();
  }, [opacity, fade, finish]);

  return (
    <Animated.View
      {...panResponder.panHandlers}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      accessibilityHint="Swipe sideways to dismiss"
      accessibilityActions={[{ name: "dismiss", label: "Dismiss" }]}
      onAccessibilityAction={(event) => event.nativeEvent.actionName === "dismiss" && dismiss(1)}
      style={[styles.root, { opacity, transform: [{ translateX }] }]}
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
