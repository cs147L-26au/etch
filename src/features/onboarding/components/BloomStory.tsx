import type { ReactNode } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { ribbonArt } from "@/ui/art";
import { GrowingBudIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import SpeciesArt from "@/ui/SpeciesArt";
import { colors, paperShadow, spacing, textStyles } from "@/theme";

const stageSize = 88;

type StageProps = {
  art: ReactNode;
  /** "This week" */
  when: string;
  /** "You can't see your drawing" */
  detail: string;
};

/** One end of the story: a round frame with its art, a label and a short line under it. */
const Stage = ({ art, when, detail }: StageProps) => (
  <View style={styles.stage}>
    <View style={styles.frame}>{art}</View>
    <MonoLabel size="small" style={styles.when}>
      {when}
    </MonoLabel>
    <Text style={styles.detail}>{detail}</Text>
  </View>
);

/**
 * O.6: what a sketch becomes. This week it is a locked bud; on Sunday at 9:00 am
 * Etch gives the week's sketches back as flowers, tied into a bouquet.
 */
const BloomStory = () => (
  <View
    style={styles.root}
    accessible
    accessibilityLabel="What happens next: this week, your sketch is a locked bud, and you can't see your drawing yet. On Sunday at 9:00 am, your drawings unlock, and Etch gives them back as flowers, tied into a bouquet."
  >
    <MonoLabel size="small" style={styles.heading}>
      What happens next
    </MonoLabel>

    <View style={styles.row}>
      <Stage art={<GrowingBudIcon size={46} />} when="This week" detail="You can't see your drawing yet" />

      <View style={styles.arrow}>
        <MonoLabel size="small" color={colors.ink}>
          Sunday 9 am
        </MonoLabel>
        <Svg width={64} height={20} viewBox="0 0 64 20">
          <Path
            d="M3 12 C 18 2, 40 20, 58 9"
            fill="none"
            stroke={colors.inkMuted}
            strokeWidth={1.4}
            strokeDasharray="3 4"
            strokeLinecap="round"
          />
          <Path d="M52 5 L 59 9 L 53 15" fill="none" stroke={colors.inkMuted} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </View>

      <Stage
        art={
          // Three flowers tied with the satin bow.
          <View style={styles.bouquet}>
            <SpeciesArt speciesId="pressed-larkspur" size={38} tilt={-16} style={[styles.flower, { left: 2, top: 14 }]} />
            <SpeciesArt speciesId="geranium" size={38} tilt={12} style={[styles.flower, { left: 30, top: 12 }]} />
            <SpeciesArt speciesId="cherry-blossom" size={42} style={[styles.flower, { left: 15, top: -2 }]} />
            <Image source={ribbonArt} resizeMode="contain" style={styles.bow} />
          </View>
        }
        when="Your bouquet"
        detail="Your drawings unlock"
      />
    </View>
  </View>
);

export default BloomStory;

const styles = StyleSheet.create({
  root: {
    ...paperShadow,
    shadowOpacity: 0.06,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.card,
    backgroundColor: colors.frostedCard,
  },
  heading: {
    alignSelf: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: spacing.md,
  },
  stage: {
    width: stageSize + 16,
    alignItems: "center",
  },
  frame: {
    width: stageSize,
    height: stageSize,
    borderRadius: stageSize / 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.hairlineFaint,
    backgroundColor: colors.card,
  },
  when: {
    marginTop: spacing.sm,
  },
  detail: {
    ...textStyles.bodySmall,
    marginTop: 2,
    textAlign: "center",
    color: colors.ink,
  },
  arrow: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    height: stageSize,
    justifyContent: "center",
  },
  bouquet: {
    width: 70,
    height: 70,
  },
  flower: {
    position: "absolute",
  },
  bow: {
    position: "absolute",
    left: 7,
    top: 36,
    width: 56,
    height: 42,
  },
});
