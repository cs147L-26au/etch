import type { ImageSourcePropType } from "react-native";

import type { PromptCategoryId, SpeciesId } from "@/domain/types";

// Bundled art, keyed by catalog slug. The domain layer stays free of assets.
// A `require` of a bundled image is a number, which both React Native's Image and expo-image take.
export const speciesArt: Record<SpeciesId, number> = {
  "pressed-larkspur": require("../../assets/species/pressed-larkspur.png"),
  geranium: require("../../assets/species/geranium.png"),
  "cherry-blossom": require("../../assets/species/cherry-blossom.png"),
  orchid: require("../../assets/species/orchid.png"),
  lotus: require("../../assets/species/lotus.png"),
  "watercolor-sprig": require("../../assets/species/watercolor-sprig.png"),
};

export const promptExampleArt: Record<PromptCategoryId, ImageSourcePropType> = {
  texture: require("../../assets/prompts/texture-example.jpg"),
  pattern: require("../../assets/prompts/pattern-example.jpg"),
  color: require("../../assets/prompts/color-example.jpg"),
};

// The same avatar for every user (Home header).
export const avatarArt = {
  artist: require("../../assets/avatars/artist-avatar.png") as ImageSourcePropType,
};

/** The satin ribbon bow on the weekly bouquet (3.12), on a transparent background. */
export const ribbonArt: ImageSourcePropType = require("../../assets/bouquet/ribbon.png");

export const textureArt = {
  kraft: require("../../assets/textures/kraft.png") as ImageSourcePropType,
};

/**
 * The point of each species art that sits on the flower's map coordinate, as a fraction
 * of the image (0,0 top-left, 1,1 bottom-right), plus the image's width / height.
 * A bloom with no stem is pinned at its center. A stem is pinned at its bottom, and
 * gets a small ground shadow there. Measured from the PNGs: update when an art file changes.
 */
export type ArtAnchor = { x: number; y: number; aspectRatio: number; hasStem: boolean };

export const speciesArtAnchor: Record<SpeciesId, ArtAnchor> = {
  "pressed-larkspur": { x: 0.5, y: 0.5, aspectRatio: 369 / 385, hasStem: false },
  geranium: { x: 0.5, y: 0.5, aspectRatio: 580 / 561, hasStem: false },
  "cherry-blossom": { x: 0.5, y: 0.5, aspectRatio: 162 / 164, hasStem: false },
  orchid: { x: 0.5, y: 0.5, aspectRatio: 354 / 286, hasStem: false },
  lotus: { x: 0.5, y: 0.5, aspectRatio: 253 / 232, hasStem: false },
  "watercolor-sprig": { x: 0.399, y: 0.993, aspectRatio: 569 / 809, hasStem: true },
};
