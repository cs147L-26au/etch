import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { SpeciesId } from "@/domain/types";
import { CloseIcon, DashedSquiggle } from "@/ui/icons";
import PaperCard from "@/ui/PaperCard";
import SpeciesArt from "@/ui/SpeciesArt";
import useReduceMotion from "@/ui/useReduceMotion";
import { colors, fonts, maxScale, minTouchTarget, spacing, textStyles } from "@/theme";

type AboutEtchCardProps = {
  visible: boolean;
  onDismiss: () => void;
};

const footerFlowers: { speciesId: SpeciesId; tilt: number }[] = [
  { speciesId: "geranium", tilt: -8 },
  { speciesId: "cherry-blossom", tilt: 5 },
  { speciesId: "orchid", tilt: -4 },
  { speciesId: "pressed-larkspur", tilt: 7 },
];

// The three words Etch uses, so people can come back here to look them up.
const terms = [
  {
    name: "Seed",
    description: "A small prompt to look for, like a color or a pattern. You get three new seeds every day.",
  },
  {
    name: "Flower",
    description: "Your drawing, with a photo of what inspired it. It's planted on your map, and stays hidden until Sunday.",
  },
  {
    name: "Bouquet",
    description: "Every Sunday, your week's flowers come back to you as a bouquet. You can also make bouquets to send.",
  },
];

const maxCardWidth = 420;
const openDuration = 500;
const closeDuration = 280;
// One float cycle (up, then back down) and how far the card drifts.
const floatHalfCycle = 1800;
const floatDistance = 4;
// Rough center of the "etch" wordmark in the Home header, from the top-left
// safe-area corner. The card starts here and travels to the middle.
const logoCenter = { x: spacing.screenGutter + 42, y: spacing.sm + 26 };

/**
 * The "Why etch?" note card. Opens from the Home wordmark: it travels from the
 * logo to the middle of the screen, growing from small while it whips one full
 * turn around its vertical axis, over a dimmed screen. Once open it floats gently.
 */
const AboutEtchCard = ({ visible, onDismiss }: AboutEtchCardProps) => {
  const reduceMotion = useReduceMotion();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const progress = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const floatLoop = useRef<Animated.CompositeAnimation | null>(null);
  // Stays mounted while the close animation plays, after `visible` turns false.
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) {
      progress.setValue(0);
      setMounted(true);

      return;
    }

    floatLoop.current?.stop();
    floatLoop.current = null;
    float.setValue(0);

    const closing = Animated.timing(progress, {
      toValue: 0,
      duration: reduceMotion ? 150 : closeDuration,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    });

    closing.start(({ finished }) => {
      if (finished) {
        setMounted(false);
      }
    });

    return () => closing.stop();
  }, [visible, reduceMotion, progress, float]);

  // Starts once the modal is on screen, so the first frame is not skipped.
  const playOpen = () => {
    Animated.timing(progress, {
      toValue: 1,
      duration: reduceMotion ? 200 : openDuration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && !reduceMotion) {
        startFloating();
      }
    });
  };

  const startFloating = () => {
    const drift = (toValue: number) =>
      Animated.timing(float, {
        toValue,
        duration: floatHalfCycle,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });

    floatLoop.current = Animated.loop(Animated.sequence([drift(1), drift(0)]));
    floatLoop.current.start();
  };

  useEffect(() => () => floatLoop.current?.stop(), []);

  const cardTransform = reduceMotion
    ? []
    : [
        { perspective: 1000 },
        {
          translateX: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [insets.left + logoCenter.x - width / 2, 0],
          }),
        },
        {
          translateY: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [insets.top + logoCenter.y - height / 2, 0],
          }),
        },
        { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.12, 1] }) },
        {
          rotateY: progress.interpolate({ inputRange: [0, 1], outputRange: ["-360deg", "0deg"] }),
        },
      ];

  const cardOpacity = progress.interpolate({
    inputRange: [0, 0.15, 1],
    outputRange: [0, 1, 1],
  });

  const cardWidth = Math.min(width - spacing.screenGutter * 2, maxCardWidth);
  const cardMaxHeight = height - insets.top - insets.bottom - spacing.xl * 2;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onShow={playOpen}
      onRequestClose={onDismiss}
    >
      <View style={styles.root}>
        <Animated.View style={[styles.scrim, { opacity: progress }]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onDismiss}
            accessibilityRole="button"
            accessibilityLabel="Close"
          />
        </Animated.View>

        {/* Its own layer: on iOS a card spinning in 3D otherwise cuts through the
            dim scrim, and the half that dips "into" the screen draws darker. */}
        <Animated.View
          collapsable={false}
          style={[
            styles.stage,
            {
              transform: [
                {
                  translateY: float.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -floatDistance],
                  }),
                },
              ],
            },
          ]}
        >
          <Animated.View
            accessibilityViewIsModal
            style={{ opacity: cardOpacity, transform: cardTransform }}
          >
            <PaperCard
              tearLine={false}
              style={{ width: cardWidth, maxHeight: cardMaxHeight }}
              contentStyle={styles.cardBody}
            >
              <ScrollView contentContainerStyle={styles.content} bounces={false}>
                <View style={styles.brand}>
                  <Text maxFontSizeMultiplier={maxScale.display} style={styles.wordmark} accessibilityLabel="etch">
                    etch
                  </Text>
                  <DashedSquiggle />
                </View>

                <View style={styles.rule} />

                <Text maxFontSizeMultiplier={maxScale.title} accessibilityRole="header" style={styles.heading}>
                  Why etch?
                </Text>
                <Text style={styles.body}>
                  Art doesn't have to be a masterpiece. Etch gives you a small reason to look around each
                  day and draw what you notice.
                </Text>

                <Text maxFontSizeMultiplier={maxScale.title} accessibilityRole="header" style={styles.subheading}>
                  How it works
                </Text>
                <View style={styles.steps}>
                  {terms.map(({ name, description }) => (
                    <View key={name} style={styles.step} accessible accessibilityLabel={`${name}: ${description}`}>
                      <Text maxFontSizeMultiplier={maxScale.title} style={styles.stepName}>
                        {name}
                      </Text>
                      <Text style={styles.stepText}>{description}</Text>
                    </View>
                  ))}
                </View>


              </ScrollView>

              {/* Outside the scroll, so the flowers always show at the bottom of the card. */}
              <View style={styles.flowers} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                {footerFlowers.map(({ speciesId, tilt }) => (
                  <SpeciesArt key={speciesId} speciesId={speciesId} size={36} tilt={tilt} />
                ))}
              </View>

              <Pressable
                onPress={onDismiss}
                accessibilityRole="button"
                accessibilityLabel="Close"
                hitSlop={8}
                style={styles.close}
              >
                <CloseIcon size={20} color={colors.inkMuted} />
              </Pressable>
            </PaperCard>
          </Animated.View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default AboutEtchCard;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
  },
  stage: {
    zIndex: 1,
  },
  cardBody: {
    flexShrink: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
  },
  brand: {
    alignItems: "center",
  },
  wordmark: {
    ...textStyles.wordmark,
    color: colors.ink,
  },
  rule: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.hairline,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  heading: {
    ...textStyles.title,
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  body: {
    ...textStyles.body,
    color: colors.inkSoft,
    marginBottom: spacing.sm,
  },
  subheading: {
    ...textStyles.heading,
    color: colors.ink,
    marginTop: spacing.sm,
  },
  steps: {
    gap: spacing.sm,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  step: {
    gap: 2,
  },
  stepName: {
    ...textStyles.body,
    fontFamily: fonts.serifMedium,
    color: colors.ink,
  },
  stepText: {
    ...textStyles.body,
    color: colors.inkSoft,
  },
  flowers: {
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  close: {
    position: "absolute",
    top: spacing.xs,
    right: spacing.xs,
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
});
