import { useRef, useState } from "react";
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from "react-native";

import { formatSeedNumber, seedsPerPacket } from "@/domain/seedPackets";
import type { PromptCategoryId } from "@/domain/types";
import { promptExampleArt } from "@/ui/art";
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
 * Today's kraft seed packet (H.1). Tapping it tears the strip off and drops
 * the body away, then calls `onTorn` so Home can reveal the seeds.
 */
const SeedPacket = ({ firstSeedNumber, dateLabel, categories, onTorn }: SeedPacketProps) => {
  const progress = useRef(new Animated.Value(0)).current;
  const [tearing, setTearing] = useState(false);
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

    Animated.timing(progress, {
      toValue: 1,
      duration: 750,
      easing: ease,
      useNativeDriver: true,
    }).start(() => onTorn());
  };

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
    >
      <Animated.View style={[styles.strip, stripStyle]}>
        <PaperCard paper="kraft" tearLine={false} contentStyle={styles.stripContent}>
          <MonoLabel color={colors.inkOnKraft}>Etch Seed Co.</MonoLabel>
        </PaperCard>
      </Animated.View>

      <Animated.View style={[styles.body, bodyStyle]}>
        <View style={styles.bodyPaper}>
          <PaperCard paper="kraft" tearLine={false} contentStyle={styles.bodyContent}>
            <View style={styles.tearHere}>
              <ScissorsIcon size={18} color={colors.inkOnKraft} strokeWidth={1.5} />
              <View style={styles.tearRule} />
              <MonoLabel size="small" color={colors.inkOnKraft}>
                Tear here
              </MonoLabel>
            </View>
            <MonoLabel color={colors.inkOnKraft} style={styles.packetNumber}>
              {`${formatSeedNumber(firstSeedNumber)}, ${dateLabel}`}
            </MonoLabel>
            <View style={styles.headlineRow}>
              <Text maxFontSizeMultiplier={maxScale.display} style={styles.headline}>{`${seedsPerPacket} seeds\nfor today`}</Text>
              <View style={styles.fan}>
                {categories.map((categoryId, index) => (
                  <Image
                    key={categoryId}
                    source={promptExampleArt[categoryId]}
                    accessible={false}
                    style={[styles.fanImage, fanPositions[index % fanPositions.length]]}
                  />
                ))}
              </View>
            </View>
            <View style={styles.cta}>
              <ScissorsIcon size={15} color={colors.cream} />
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
  { left: 0, top: 10, transform: [{ rotate: "-8deg" }] },
  { left: 26, top: 0, transform: [{ rotate: "4deg" }] },
  { left: 48, top: 18, transform: [{ rotate: "12deg" }] },
];

const styles = StyleSheet.create({
  strip: {
    zIndex: 2,
  },
  stripContent: {
    height: 40,
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  body: {
    marginTop: -6,
  },
  bodyPaper: {
    ...paperShadow,
  },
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
    borderTopWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.inkOnKraft,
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
    width: 104,
    height: 74,
  },
  fanImage: {
    position: "absolute",
    width: 52,
    height: 52,
    borderWidth: 3,
    borderColor: colors.card,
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
