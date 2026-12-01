import { useEffect, useRef } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";

import { promptCategories } from "@/domain/catalog";
import { speciesName } from "@/domain/flowerLifecycle";
import { CheckIcon, ChevronRightIcon, PencilIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PaperCard from "@/ui/PaperCard";
import SpeciesArt from "@/ui/SpeciesArt";
import useReduceMotion from "@/ui/useReduceMotion";
import { colors, minTouchTarget, radii, spacing, textStyles } from "@/theme";

import type { HomeSeed } from "../useHomeSeeds";

type SeedCardProps = {
  item: HomeSeed;
  tilt: number;
  onPress: () => void;
};

/**
 * One seed on Home (H.0, H.2), as a kraft seed packet: the flower it grows on the
 * left; the prompt and a "Draw it" button in a column on the right. Unplanted packets
 * rock gently to invite a tap. A planted seed shows "Planted today" instead, keeps
 * still, and is not a button.
 */
// One rock: from the packet's tilt to a little past it and back, eased.
const rockDegrees = 1.2;
const rockMs = 1600;

/** A slow, gentle rock around `tilt`, each packet in its own rhythm. Still with Reduce Motion. */
const useRocking = (tilt: number, active: boolean) => {
  const reduceMotion = useReduceMotion();
  const rock = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active || reduceMotion) {
      rock.setValue(0);

      return;
    }

    const ease = Easing.inOut(Easing.sin);
    // Each packet has its own speed (from its tilt), so they never fall into step.
    const ms = rockMs + Math.abs(tilt) * 900;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(rock, { toValue: 1, duration: ms, easing: ease, useNativeDriver: true }),
        Animated.timing(rock, { toValue: -1, duration: ms * 2, easing: ease, useNativeDriver: true }),
        Animated.timing(rock, { toValue: 0, duration: ms, easing: ease, useNativeDriver: true }),
      ]),
    );
    const timer = setTimeout(() => loop.start(), Math.abs(tilt) * 1500);

    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [active, reduceMotion, rock, tilt]);

  return rock.interpolate({
    inputRange: [-1, 1],
    outputRange: [`${tilt - rockDegrees}deg`, `${tilt + rockDegrees}deg`],
  });
};

const SeedCard = ({ item, tilt, onPress }: SeedCardProps) => {
  const { prompt, categoryName, plantedFlower } = item;
  const planted = plantedFlower !== null;
  const speciesId = planted ? plantedFlower.speciesId : promptCategories[prompt.categoryId].defaultSpeciesId;
  const grows = `Grows a ${speciesName(speciesId).toLowerCase()}.`;

  const rotate = useRocking(tilt, !planted);

  const content = (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <PaperCard paper="kraft" edge="note" contentStyle={styles.content}>
        <SpeciesArt speciesId={speciesId} size={64} tilt={-8} />
        <View style={styles.column}>
          <Text style={styles.prompt}>{prompt.body}</Text>
          {planted ? (
            <View style={styles.plantedRow}>
              <CheckIcon size={13} color={colors.inkOnKraft} />
              <MonoLabel size="small" color={colors.inkOnKraft}>
                Planted today
              </MonoLabel>
            </View>
          ) : (
            // Looks like a button; the whole packet is the button, so this is not its own control.
            <View style={styles.action}>
              <PencilIcon size={15} color={colors.cream} />
              <MonoLabel size="small" color={colors.cream}>
                Draw it
              </MonoLabel>
              <ChevronRightIcon size={14} color={colors.cream} />
            </View>
          )}
        </View>
      </PaperCard>
    </Animated.View>
  );

  if (planted) {
    return (
      <View accessible accessibilityLabel={`${categoryName} seed, planted today. ${prompt.body} ${grows}`}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${categoryName} seed. ${prompt.body} ${grows}`}
      accessibilityHint="Opens the drawing step for this seed"
      style={({ pressed }) => pressed && styles.pressed}
    >
      {content}
    </Pressable>
  );
};

export default SeedCard;

const styles = StyleSheet.create({
  // The flower and the prompt line up at the top, clear of the dashed tear line.
  content: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    paddingHorizontal: 18,
  },
  // The prompt, then the button under it, beside the flower.
  column: {
    flex: 1,
    alignItems: "flex-start",
  },
  prompt: {
    ...textStyles.body,
    color: colors.ink,
  },
  plantedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: spacing.sm,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: minTouchTarget - 8,
    marginTop: spacing.sm,
    paddingHorizontal: 16,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});
