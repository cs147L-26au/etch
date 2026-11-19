// The global catalog. It mirrors the catalog tables (flower_species,
// prompt_categories, prompts). Prompt IDs are fixed UUIDs so they match the
// rows that the Supabase seed script will insert later.
import {
  type FlowerSpecies,
  type Prompt,
  type PromptCategory,
  type PromptCategoryId,
  type PromptId,
  type SpeciesId,
  toPromptId,
} from "./types";

export const flowerSpecies: Record<SpeciesId, FlowerSpecies> = {
  "pressed-larkspur": { id: "pressed-larkspur", displayName: "Pressed larkspur" },
  geranium: { id: "geranium", displayName: "Geranium" },
  "cherry-blossom": { id: "cherry-blossom", displayName: "Cherry blossom" },
  orchid: { id: "orchid", displayName: "Orchid" },
  lotus: { id: "lotus", displayName: "Lotus" },
  "watercolor-sprig": { id: "watercolor-sprig", displayName: "Watercolor sprig" },
};

/** Species for a flower planted without a seed. */
export const unseededSpeciesId: SpeciesId = "watercolor-sprig";

export const promptCategories: Record<PromptCategoryId, PromptCategory> = {
  texture: { id: "texture", displayName: "Texture", defaultSpeciesId: "pressed-larkspur" },
  pattern: { id: "pattern", displayName: "Pattern", defaultSpeciesId: "geranium" },
  color: { id: "color", displayName: "Color", defaultSpeciesId: "cherry-blossom" },
};

/** The order of categories in a daily packet. */
export const packetCategoryOrder: PromptCategoryId[] = ["texture", "pattern", "color"];

const prompt = (
  id: string,
  categoryId: PromptCategoryId,
  body: string,
): Prompt => ({ id: toPromptId(id), categoryId, body, isActive: true });

export const prompts: Prompt[] = [
  prompt("9f26fde4-5dca-412d-a7db-10848adf8bf9", "texture", "Find a texture outdoors that catches your eye."),
  prompt("339f0bb7-1ab4-4c7f-8710-51e6040a0430", "texture", "Find the roughest surface you can touch."),
  prompt("d6d9142a-8747-4685-ad77-a1c43b1de856", "texture", "Find something soft growing in a hard place."),
  prompt("9d3f66ae-a554-47e4-907b-78583436f4e8", "pattern", "Find something that repeats."),
  prompt("c68f9527-9f48-435c-a3bf-b44a374c489b", "pattern", "Find lines that lead somewhere."),
  prompt("5a43b3e1-20ed-4213-a469-5ed8b0245a36", "pattern", "Find a shape that shows up three times."),
  prompt("70e829fb-7d9f-4c39-bdbf-49f0ac995029", "color", "Find the brightest color on your walk."),
  prompt("12a849b6-21df-4e00-bd2b-213e6518aefc", "color", "Find two colors that should not match, but do."),
  prompt("251ad549-0203-4f54-9ab7-8d1df4fa7fe2", "color", "Find a color you would never wear."),
];

const promptsById = new Map(prompts.map((item) => [item.id, item]));

export const getPrompt = (id: PromptId): Prompt | undefined => promptsById.get(id);

export const activePromptsIn = (categoryId: PromptCategoryId): Prompt[] =>
  prompts.filter((item) => item.isActive && item.categoryId === categoryId);
