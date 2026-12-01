import { Image, StyleSheet, Text, View } from "react-native";

import type { SpeciesId } from "@/domain/types";
import { ribbonArt } from "@/ui/art";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import SpeciesArt from "@/ui/SpeciesArt";
import { colors, maxScale, paperShadow, spacing, textStyles } from "@/theme";

type WeeklyPresentCardProps = {
  /** "Weekly bouquet", "This week's bouquet" */
  label: string;
  /** "Your bouquet is ready" */
  title: string;
  /** "4 flowers unlocked, next in 5 days" */
  subtitle?: string;
  /** The bouquet's flowers; up to four peek out over the card. */
  species: SpeciesId[];
  /** "Open" (solid, the bouquet waits) or "View" (outline, already opened). */
  action: { label: string; variant: "solid" | "outline"; hint: string };
  onPress: () => void;
};

// Room above the card for the flowers that peek out from behind it.
const peek = 84;

// Where each flower sits behind the card's top edge, left to right.
const flowerSpots = [
  { left: "4%", top: 34, size: 92, tilt: -12 },
  { left: "24%", top: 0, size: 128, tilt: -4 },
  { left: "52%", top: -6, size: 96, tilt: 8 },
  { left: "70%", top: 30, size: 108, tilt: 14 },
] as const;

/**
 * Home's weekly bouquet card (H.1): the week's flowers peek out from behind a frosted
 * card, tied with the bouquet's satin bow. "Your bouquet is ready" with Open until it is opened,
 * then "This week's bouquet" with View until the next one arrives.
 */
const WeeklyPresentCard = ({ label, title, subtitle, species, action, onPress }: WeeklyPresentCardProps) => {
  const shown = flowerSpots.map((_, index) => species[index % Math.max(1, species.length)]);

  return (
    <View style={styles.root}>
      {species.length > 0 && (
        <View
          style={styles.flowers}
          pointerEvents="none"
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
        >
          {flowerSpots.map((spot, index) => (
            <SpeciesArt
              key={index}
              speciesId={shown[index]}
              size={spot.size}
              tilt={spot.tilt}
              style={[styles.flower, { left: spot.left, top: spot.top }]}
            />
          ))}
        </View>
      )}

      <View style={styles.card}>
        {/* The satin bow from the bouquet, its knot on the card's top edge. */}
        <View style={styles.bowRow} pointerEvents="none">
          <Image source={ribbonArt} resizeMode="contain" style={styles.bow} accessible={false} />
        </View>

        <View style={styles.text}>
          <MonoLabel size="small">{label}</MonoLabel>
          <Text maxFontSizeMultiplier={maxScale.title} style={styles.title}>
            {title}
          </Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
        <PillButton
          label={action.label}
          size="compact"
          variant={action.variant}
          onPress={onPress}
          accessibilityHint={action.hint}
        />
      </View>
    </View>
  );
};

export default WeeklyPresentCard;

const styles = StyleSheet.create({
  root: {
    paddingTop: peek,
  },
  flowers: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: peek + 60,
  },
  flower: {
    position: "absolute",
  },
  card: {
    ...paperShadow,
    shadowOpacity: 0.08,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 112,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: colors.card,
    backgroundColor: colors.frostedCard,
  },
  // A full-width row centers the bow on the card, whatever the card's padding.
  bowRow: {
    position: "absolute",
    left: 0,
    right: 0,
    top: -17,
    alignItems: "center",
  },
  // 84 x 63 pt; its knot, 27% down the image, sits on the card's top edge.
  bow: {
    width: 84,
    height: 63,
  },
  text: {
    flex: 1,
  },
  title: {
    ...textStyles.heading,
    marginTop: 5,
    color: colors.ink,
  },
  subtitle: {
    ...textStyles.caption,
    marginTop: 2,
    color: colors.inkMuted,
  },
});
