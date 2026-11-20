import type { ImageSourcePropType } from "react-native";

import type { PromptCategoryId, SpeciesId } from "@/domain/types";

// Bundled art, keyed by catalog slug. The domain layer stays free of assets.
export const speciesArt: Record<SpeciesId, ImageSourcePropType> = {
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

export const textureArt = {
  kraft: require("../../assets/textures/kraft.png") as ImageSourcePropType,
};
