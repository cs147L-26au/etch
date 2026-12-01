import { useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Line } from "react-native-svg";

import { promptCategories } from "@/domain/catalog";
import { formatSeedNumber, seedsPerPacket } from "@/domain/seedPackets";
import type { PromptCategoryId } from "@/domain/types";
import FlowerWithSeeds from "@/ui/FlowerWithSeeds";
import { ScissorsIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PaperCard from "@/ui/PaperCard";
import useReduceMotion from "@/ui/useReduceMotion";
import { colors, fonts, maxScale, paperShadow, radii, textStyles } from "@/theme";

type SeedPacketProps = {
  firstSeedNumber: number;
  dateLabel: string;
  categories: PromptCategoryId[];
  /** Called when the tear animation ends. */
  onTorn: () => void;
};

const ease = Easing.bezier(0.2, 0.8, 0.2, 1);

/**
 * Today's kraft seed packet (H.1), the same brown as the seed cards. Tapping it sends the scissors snipping along the
 * dashed line, tears the strip off and drops the body away, then calls `onTorn` so Home
 * can reveal the seeds.
 */
const SeedPacket = ({ firstSeedNumber, dateLabel, categories, onTorn }: SeedPacketProps) => {
  const progress = useRef(new Animated.Value(0)).current;
  // The scissors' cut along the dashed line, before the strip tears off.
  const cut = useRef(new Animated.Value(0)).current;
  const [tearing, setTearing] = useState(false);
  const [ruleWidth, setRuleWidth] = useState(0);
  const reduceMotion = useReduceMotion();

  const tear = () => {
    if (tearing) {
      return;
    }

    setTearing(true);

    if (reduceMotion) {
      onTorn();

      return;
    }

    // First the scissors snip along the dashed line, then the strip tears off.
    Animated.sequence([
      Animated.timing(cut, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(progress, { toValue: 1, duration: 750, easing: ease, useNativeDriver: true }),
    ]).start(() => onTorn());
  };

  // The scissors travel from the start of the line to its end, opening and closing.
  const snips = 5;
  const scissorsStyle = {
    transform: [
      { translateX: cut.interpolate({ inputRange: [0, 1], outputRange: [0, ruleWidth + 6] }) },
      {
        rotate: cut.interpolate({
          inputRange: Array.from({ length: snips * 2 + 1 }, (_, index) => index / (snips * 2)),
          outputRange: Array.from({ length: snips * 2 + 1 }, (_, index) => (index % 2 === 1 ? "-16deg" : "0deg")),
        }),
      },
    ],
  };
  // Behind the scissors the dashes are cut away: the line's window slides right while
  // the line stays put, so its left part leaves the window (no cover, so any paper works).
  const cutX = cut.interpolate({ inputRange: [0, 1], outputRange: [0, ruleWidth] });
  const windowStyle = { transform: [{ translateX: cutX }] };
  const lineStyle = { transform: [{ translateX: Animated.multiply(cutX, -1) }] };

  const stripStyle = {
    opacity: progress.interpolate({ inputRange: [0, 0.7], outputRange: [1, 0], extrapolate: "clamp" }),
    transform: [
      { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, 170] }) },
      { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, -190] }) },
      { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "26deg"] }) },
    ],
  };

  const bodyStyle = {
    opacity: progress.interpolate({ inputRange: [0.2, 0.8], outputRange: [1, 0], extrapolate: "clamp" }),
    transform: [
      { translateY: progress.interpolate({ inputRange: [0.2, 1], outputRange: [0, 60], extrapolate: "clamp" }) },
      { scale: progress.interpolate({ inputRange: [0.2, 1], outputRange: [1, 0.96], extrapolate: "clamp" }) },
    ],
  };

  return (
    <Pressable
      onPress={tear}
      disabled={tearing}
      accessibilityRole="button"
      accessibilityLabel="Tear open today's seed packet"
      accessibilityHint={`Shows today's ${seedsPerPacket} seeds`}
      accessibilityState={{ disabled: tearing }}
      style={styles.packet}
    >
      <Animated.View style={[styles.strip, stripStyle]}>
        <PaperCard paper="kraft" edge="note" tearLine={false} shadow={false} contentStyle={styles.stripContent}>
          <MonoLabel color={colors.inkOnKraft}>Etch Seed Co.</MonoLabel>
        </PaperCard>
      </Animated.View>

      <Animated.View style={[styles.body, bodyStyle]}>
        <View>
          <PaperCard paper="kraft" edge="none" tearLine={false} shadow={false} contentStyle={styles.bodyContent}>
            <View style={styles.tearHere}>
              <Animated.View style={[styles.scissors, scissorsStyle]}>
                <ScissorsIcon size={18} color={colors.inkOnKraft} strokeWidth={1.5} />
              </Animated.View>
              {/* A dashed View border does not draw reliably on iOS, so the line is an SVG. */}
              <View style={styles.tearRule} onLayout={(event) => setRuleWidth(event.nativeEvent.layout.width)}>
                <Animated.View style={[styles.lineWindow, windowStyle]}>
                  <Animated.View style={lineStyle}>
                    <Svg width={ruleWidth} height={2}>
                      <Line
                        x1={0}
                        y1={1}
                        x2={ruleWidth}
                        y2={1}
                        stroke={colors.inkOnKraft}
                        strokeWidth={1.5}
                        strokeDasharray="5 4"
                      />
                    </Svg>
                  </Animated.View>
                </Animated.View>
              </View>
              <MonoLabel size="small" color={colors.inkOnKraft}>
                Tear here
              </MonoLabel>
            </View>
            <MonoLabel color={colors.inkOnKraft} style={styles.packetNumber}>
              {`${formatSeedNumber(firstSeedNumber)}, ${dateLabel}`}
            </MonoLabel>
            <View style={styles.headlineRow}>
              <Text maxFontSizeMultiplier={maxScale.display} style={styles.headline}>{`${seedsPerPacket} seeds\nfor today`}</Text>
              {/* Today's three flowers, each with its seeds. */}
              <View style={styles.fan} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                {categories.map((categoryId, index) => (
                  <View key={categoryId} style={[styles.fanItem, fanPositions[index % fanPositions.length]]}>
                    <FlowerWithSeeds speciesId={promptCategories[categoryId].defaultSpeciesId} size={40} tilt={0} />
                  </View>
                ))}
              </View>
            </View>
            <View style={styles.cta}>
              <Text maxFontSizeMultiplier={maxScale.control} style={styles.ctaLabel}>
                Tear open
              </Text>
            </View>
          </PaperCard>
        </View>
      </Animated.View>
    </Pressable>
  );
};

export default SeedPacket;

const fanPositions = [
  { left: -6, top: 22, transform: [{ rotate: "-10deg" }] },
  { left: 30, top: -2, transform: [{ rotate: "4deg" }] },
  { left: 56, top: 30, transform: [{ rotate: "12deg" }] },
];

const styles = StyleSheet.create({
  // One shadow around the whole packet (strip and body together, no seam). It also
  // outlines the torn top edge, which is hard to see against the page otherwise.
  packet: {
    ...paperShadow,
    shadowOpacity: 0.2,
    shadowRadius: 14,
  },
  strip: {
    zIndex: 2,
  },
  stripContent: {
    height: 40,
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  // Right under the strip, not overlapping it: the frosted paper is see-through, so an
  // overlap would show as a darker band.
  body: {},
  bodyContent: {
    paddingTop: 10,
    paddingBottom: 16,
    paddingHorizontal: 18,
  },
  tearHere: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginLeft: -12,
  },
  tearRule: {
    flex: 1,
    height: 2,
  },
  // Above the line, so the scissors pass over it as they cut.
  scissors: {
    zIndex: 1,
  },
  lineWindow: {
    overflow: "hidden",
  },
  packetNumber: {
    marginTop: 14,
  },
  headlineRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 18,
  },
  headline: {
    ...textStyles.display,
    color: colors.ink,
  },
  fan: {
    width: 124,
    height: 96,
  },
  fanItem: {
    position: "absolute",
  },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 44,
    marginTop: 26,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
  },
  ctaLabel: {
    ...textStyles.control,
    color: colors.cream,
  },
});
