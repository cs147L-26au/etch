import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import FlowerWithSeeds from "@/ui/FlowerWithSeeds";
import PaperCard from "@/ui/PaperCard";
import SpeciesArt from "@/ui/SpeciesArt";
import WrappedBouquet from "@/ui/WrappedBouquet";
import { colors, maxScale, spacing, textStyles } from "@/theme";

type ConceptProps = {
  art: ReactNode;
  title: string;
  description: string;
};

const artBox = 92;

/** One idea: its art on the left, its name and a line on the right. */
const Concept = ({ art, title, description }: ConceptProps) => (
  <View style={styles.concept} accessible accessibilityLabel={`${title}: ${description}`}>
    <View style={styles.art} importantForAccessibility="no-hide-descendants">
      {art}
    </View>
    <View style={styles.text}>
      <Text maxFontSizeMultiplier={maxScale.title} style={styles.title}>
        {title}
      </Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  </View>
);

// The app's own pieces, small: a seed packet, a flower, a wrapped bouquet.

/** A seed: a small kraft seed packet with its flower and seeds, like the cards on Home. */
const SeedArt = () => (
  <PaperCard paper="kraft" edge="note" tearLine={false} shadow={false} style={styles.seed} contentStyle={styles.seedBody}>
    <FlowerWithSeeds speciesId="cherry-blossom" size={38} />
  </PaperCard>
);

/** A flower: what a sketch becomes once it blooms. */
const FlowerArt = () => <SpeciesArt speciesId="cherry-blossom" size={78} tilt={-6} />;

/** A bouquet: the wrapped bouquet with its satin bow. */
const BouquetArt = () => (
  <WrappedBouquet species={["cherry-blossom", "geranium", "pressed-larkspur", "lotus", "orchid", "watercolor-sprig"]} width={64} still />
);

/** Seed, then flower, then bouquet: the idea of Etch, top to bottom (A.1). */
const ConceptRow = () => (
  <View style={styles.root}>
    <Concept art={<SeedArt />} title="Seed" description="A small prompt, every day" />
    <Concept art={<FlowerArt />} title="Flower" description="Your sketch and the place that inspired it" />
    <Concept art={<BouquetArt />} title="Bouquet" description="Your flowers, tied together to give" />
  </View>
);

export default ConceptRow;

const styles = StyleSheet.create({
  // A narrower column, centered on the screen, so the art is not pushed to the left edge.
  root: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 320,
    gap: spacing.lg,
  },
  concept: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  art: {
    width: artBox,
    height: artBox,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    flex: 1,
  },
  title: {
    ...textStyles.heading,
    color: colors.ink,
  },
  description: {
    ...textStyles.bodySmall,
    marginTop: 2,
    color: colors.inkMuted,
  },
  seed: {
    width: 78,
  },
  seedBody: {
    height: 62,
    alignItems: "center",
    justifyContent: "center",
  },
});
