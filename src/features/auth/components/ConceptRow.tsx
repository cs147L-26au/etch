import type { ReactNode } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { promptExampleArt } from "@/ui/art";
import PaperCard from "@/ui/PaperCard";
import SpeciesArt from "@/ui/SpeciesArt";
import { colors, textStyles } from "@/theme";

type ConceptProps = {
  art: ReactNode;
  title: string;
  description: string;
};

const Concept = ({ art, title, description }: ConceptProps) => (
  <View style={styles.concept} accessible accessibilityLabel={`${title}: ${description}`}>
    <View style={styles.art} importantForAccessibility="no-hide-descendants">
      {art}
    </View>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.description}>{description}</Text>
  </View>
);

const Connector = () => (
  <Svg width={28} height={10} viewBox="0 0 28 10" style={styles.connector}>
    <Path d="M2 5h24" stroke={colors.inkMuted} strokeWidth={1.4} strokeDasharray="3 3" />
  </Svg>
);

const SeedArt = () => (
  <PaperCard paper="kraft" tearLine={false} tilt={-6} style={styles.seed} contentStyle={styles.seedBody}>
    <Image source={promptExampleArt.texture} style={styles.seedPhoto} accessible={false} />
  </PaperCard>
);

// A folded paper cone: three facets whose folds meet at the tip. The side
// facets get a faint shade so the cone reads as folded, not flat.
const BouquetWrap = () => (
  <Svg width={84} height={84} viewBox="0 0 64 64" style={StyleSheet.absoluteFill}>
    <Path d="M17 37 L32 63 L47 37 Z" fill={colors.card} />
    <Path d="M17 37 L25.5 38.5 L32 63 Z" fill={colors.hairlineFaint} />
    <Path d="M38.5 38.5 L47 37 L32 63 Z" fill={colors.hairlineFaint} />
    <Path
      d="M17 37 L32 63 L47 37 M25.5 38.5 L32 63 L38.5 38.5 M17 37 L25.5 38.5 L38.5 38.5 L47 37"
      fill="none"
      stroke={colors.hairline}
      strokeWidth={0.9}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </Svg>
);

const BouquetArt = () => (
  <View style={styles.bouquet}>
    <SpeciesArt speciesId="geranium" size={56} tilt={-14} style={[styles.stem, { left: -6, top: -2 }]} />
    <SpeciesArt speciesId="cherry-blossom" size={52} tilt={12} style={[styles.stem, { left: 36, top: 2 }]} />
    <SpeciesArt speciesId="pressed-larkspur" size={60} tilt={-4} style={[styles.stem, { left: 13, top: -14 }]} />
    <BouquetWrap />
  </View>
);

/** Seed, then flower, then bouquet: the idea of Etch in one row (A.1). */
const ConceptRow = () => (
  <View style={styles.root}>
    <Concept art={<SeedArt />} title="Seed" description="A small prompt, every day" />
    <Connector />
    <Concept
      art={<SpeciesArt speciesId="geranium" size={78} tilt={-6} />}
      title="Flower"
      description="Your sketch and its place"
    />
    <Connector />
    <Concept art={<BouquetArt />} title="Bouquet" description="A gift of flowers" />
  </View>
);

export default ConceptRow;

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  concept: {
    flex: 1,
    alignItems: "center",
  },
  art: {
    width: 84,
    height: 84,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    ...textStyles.body,
    fontSize: 20,
    lineHeight: 24,
    marginTop: 10,
    color: colors.ink,
  },
  description: {
    ...textStyles.caption,
    fontSize: 13,
    lineHeight: 17,
    marginTop: 2,
    textAlign: "center",
    color: colors.inkMuted,
  },
  connector: {
    marginTop: 38,
  },
  seed: {
    width: 48,
  },
  seedBody: {
    height: 57,
    alignItems: "center",
    justifyContent: "center",
  },
  seedPhoto: {
    width: 32,
    height: 32,
    borderWidth: 2,
    borderColor: colors.card,
  },
  bouquet: {
    width: 84,
    height: 84,
  },
  stem: {
    position: "absolute",
  },
});
