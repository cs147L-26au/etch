import type { Prompt, PromptCategoryId } from "@/domain/types";

// UI copy for the "Draw it on paper" packet: the steps, and a few ideas for each
// prompt. Kept out of the catalog, which is data.

/** How to grow a seed, in three steps. */
export const drawSteps = ["Go outside and look", "Draw it on paper", "Capture and plant sketch"];

// A few things to look for, per prompt (by prompt ID). Falls back to the category's.
const promptIdeas: Record<string, string[]> = {
  "9f26fde4-5dca-412d-a7db-10848adf8bf9": ["Tree bark", "Moss", "A rough wall", "Fallen leaves"],
  "339f0bb7-1ab4-4c7f-8710-51e6040a0430": ["Sidewalk cracks", "A brick", "Pine cones", "Rusty metal"],
  "d6d9142a-8747-4685-ad77-a1c43b1de856": ["Moss on stone", "A weed in a crack", "Lichen", "Grass by a curb"],
  "9d3f66ae-a554-47e4-907b-78583436f4e8": ["Fence slats", "Windows", "Leaves on a branch", "Floor tiles"],
  "c68f9527-9f48-435c-a3bf-b44a374c489b": ["A path", "Power lines", "Stairs", "Rows of trees"],
  "5a43b3e1-20ed-4213-a469-5ed8b0245a36": ["Arches", "Petals", "Street lamps", "Round stones"],
  "70e829fb-7d9f-4c39-bdbf-49f0ac995029": ["A flower", "A painted door", "A street sign", "A bike"],
  "12a849b6-21df-4e00-bd2b-213e6518aefc": ["A mural", "Leaves on pavement", "A storefront", "Laundry on a line"],
  "251ad549-0203-4f54-9ab7-8d1df4fa7fe2": ["A car", "A doorway", "A shop sign", "A bloom"],
};

const categoryIdeas: Record<PromptCategoryId, string[]> = {
  texture: ["Bark", "Stone", "Moss", "Leaves"],
  pattern: ["Fences", "Tiles", "Windows", "Leaves"],
  color: ["Flowers", "Doors", "Signs", "Sky"],
};

/** A few things to look for, for this prompt. */
export const drawIdeas = (prompt: Prompt): string[] =>
  promptIdeas[prompt.id] ?? categoryIdeas[prompt.categoryId];
