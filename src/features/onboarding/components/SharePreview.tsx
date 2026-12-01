import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import GlowBackground from "@/ui/GlowBackground";
import { CloseIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PresentGallery from "@/ui/PresentGallery";
import PresentReveal from "@/ui/PresentReveal";
import { sampleSketches } from "@/ui/sampleSketches";
import { colors, maxScale, minTouchTarget, spacing, textStyles } from "@/theme";

const steps = ["Pick your sketches", "Write a note", "Send it"];

type PreviewView = "bouquet" | "note" | "flowers";

/**
 * O.7: a sample bouquet you could make, in the real bouquet screens: the wrapped
 * bouquet with its note on a string (tap the note to unfold it), and its sketches
 * (tap the bouquet). The three steps to make one come first.
 */
const SharePreview = () => {
  const insets = useSafeAreaInsets();
  const [view, setView] = useState<PreviewView>("bouquet");

  return (
    <View>
      <View style={styles.steps} accessible accessibilityLabel={`To make one: ${steps.join(", ")}.`}>
        {steps.map((step, index) => (
          <View key={step} style={styles.step}>
            <View style={styles.number}>
              <MonoLabel size="small" color={colors.cream}>
                {String(index + 1)}
              </MonoLabel>
            </View>
            <Text maxFontSizeMultiplier={maxScale.title} style={styles.stepText}>
              {step}
            </Text>
          </View>
        ))}
      </View>
      <PresentReveal
        label="A bouquet for Maya"
        species={sampleSketches.map((sketch) => sketch.speciesId)}
        noteTeaser="For Maya, from my walks this week."
        noteHeading="To Maya"
        noteBody="I drew these on my walks this week and thought of you. The lake was the best part."
        noteSigner="you"
        noteOpen={view === "note"}
        onOpenNote={() => setView("note")}
        onFoldNote={() => setView("bouquet")}
        onSeeFlowers={() => setView("flowers")}
      />

      {/* The sketches open full screen, as from a real bouquet (3.13). */}
      <Modal
        visible={view === "flowers"}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setView("bouquet")}
      >
        <View style={[styles.flowers, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg }]}>
          <GlowBackground />
          <View style={styles.flowersHeader}>
            <Pressable
              onPress={() => setView("bouquet")}
              accessibilityRole="button"
              accessibilityLabel="Back to the bouquet"
              hitSlop={8}
              style={styles.close}
            >
              <CloseIcon />
            </Pressable>
          </View>
          <MonoLabel style={styles.flowersLabel}>A bouquet for Maya</MonoLabel>
          <View style={styles.gallery}>
            <PresentGallery items={sampleSketches} />
          </View>
          <Text style={styles.footnote}>Tap a sketch to see the place that inspired it.</Text>
        </View>
      </Modal>

    </View>
  );
};

export default SharePreview;

const styles = StyleSheet.create({
  flowers: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  flowersHeader: {
    flexDirection: "row",
    paddingHorizontal: spacing.screenGutter,
    minHeight: minTouchTarget,
    alignItems: "center",
  },
  close: {
    width: minTouchTarget,
    height: minTouchTarget,
    justifyContent: "center",
  },
  flowersLabel: {
    alignSelf: "center",
    marginTop: spacing.md,
  },
  gallery: {
    marginTop: spacing.sm,
  },
  footnote: {
    ...textStyles.caption,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.screenGutter,
    textAlign: "center",
    color: colors.inkSoft,
  },
  steps: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  step: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  number: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
  },
  stepText: {
    ...textStyles.caption,
    textAlign: "center",
    color: colors.ink,
  },
});
