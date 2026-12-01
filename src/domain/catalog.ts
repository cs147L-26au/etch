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
  isActive = true,
): Prompt => ({ id: toPromptId(id), categoryId, body, isActive });

export const prompts: Prompt[] = [
  prompt("7ef51b9f-a171-45fb-84bb-288db34af571", "color", "Look for the brightest color you can see. Draw the thing it belongs to."),
  prompt("2c530f63-92d3-46b9-ac46-c4dbcd318f63", "color", "Find a color that reminds you of home. Draw the object it's on."),
  prompt("b87b5940-96ac-4fb9-aec7-2fd2c79f5796", "color", "Spot something red. Draw the shape of that object."),
  prompt("c3e90dda-c1f4-4fa4-a39e-0070f48f7089", "color", "Choose a flower that is in full bloom. Draw it, and shade its petals."),
  prompt("0feb6324-9d4f-40c6-a8bb-f8b261170807", "color", "Look around for the brightest thing and the darkest thing you can see. Draw both."),
  prompt("1837ad96-6670-4396-bb91-8b1c8d3c78fc", "color", "Look for a fruit or vegetable and notice the shadows on it. Draw it with its shadows."),
  prompt("ff559775-3a94-4e4f-bd3d-555144c1b993", "color", "Search for a leaf that has changed color for the season. Draw it."),
  prompt("91ebe4d0-1ccf-4d93-9c13-5756162740cd", "color", "Notice the contrast between the sky and the trees or roofs below it. Draw where they end and the sky begins."),
  prompt("af1b55d5-a5d5-4813-8d24-4666d41e7e0d", "color", "Find something painted a cheerful color. Draw it."),
  prompt("e27f81cd-acb3-41c1-92ce-25cee051156d", "color", "Look for something blue. Draw it."),
  prompt("a548924c-5e31-4326-9cb2-5dc8969f67c3", "color", "Choose a color you love. Draw the object it's on."),
  prompt("d6d4ade6-abcc-4dda-a95a-11cc07f26259", "color", "Spot something lit up by the sunlight. Draw it."),
  prompt("29346d6e-8dde-4b09-9fc2-91641a0720f9", "color", "Search for something faded by the sun. Draw it."),
  prompt("3d5fc3c4-a026-45ac-888c-0237935aeefe", "color", "Find a shadow on a sunny day. Draw the shadow and the object casting it."),
  prompt("b0c6e5c4-8e65-4280-8c5e-abbca0e72dfa", "color", "Look for something golden. Draw it."),
  prompt("c5cf5c5f-e90b-4d57-a97b-e2bf505a5baa", "color", "Spot two things that are the same color. Draw them together."),
  prompt("25d9a692-ac68-4978-99a9-7df45e4bca49", "color", "Pick a colorful thing you own and love. Draw it."),
  prompt("b5fb0d2a-9229-4e0d-afb8-3d6beff6d697", "color", "Look around a garden for something purple or pink. Draw it."),
  prompt("a592146f-520e-43d5-b83c-8cbe0e539a93", "color", "Find the most brightly colored tree near you. Draw it."),
  prompt("bd54150e-911c-44d1-aee8-c56b3b4ec74b", "color", "Choose a plant with many shades of green. Draw it, pressing harder for the darker greens."),
  prompt("22378905-9306-4b7b-b0f5-813961ca5576", "pattern", "Spot a lamp post, mailbox or fire hydrant. Draw it."),
  prompt("0d0b1cc0-30c4-4dad-a77b-c248c88ce696", "pattern", "Find a plant with lots of stems and leaves. Draw the plant."),
  prompt("9496e90d-0332-4d10-ba59-df804f7d213d", "pattern", "Sit still and listen. Draw yourself as a dot, then mark where each sound you hear comes from."),
  prompt("1365ed23-d04d-4582-8a16-213a5dab6be1", "pattern", "Watch a bird, a dog or a person. Draw them in three different poses."),
  prompt("56f56f4c-9e79-4bb6-a143-751cf5dd4dc4", "pattern", "Look at a row of houses or shops. Draw them side by side."),
  prompt("c87eeec6-cd4a-42f2-bd86-13e87a1e2e4a", "pattern", "Search for a fence, railing or staircase. Draw the lines and the gaps between them."),
  prompt("f28c42d1-3c9a-4135-89d9-32f5f3adbb39", "pattern", "Look for a spider web, honeycomb or pine cone. Draw its pattern."),
  prompt("d878863b-2d2a-4d18-8f66-6c5cb5e49973", "pattern", "Find bricks, tiles or paving stones. Draw how they fit together."),
  prompt("19f0ae24-c331-42cc-804d-f790e933394e", "pattern", "Choose a tree with many branches. Draw its branches."),
  prompt("c37001b9-ae0a-4440-8d19-552640d494e0", "pattern", "Spot a group of the same flower. Draw how each one is a little different."),
  prompt("71074f86-6b0a-4563-ace3-50605958cca6", "pattern", "Look for a window with something on the sill. Draw the window and what is on it."),
  prompt("f0abd156-edca-426f-b77b-6f4082d6367c", "pattern", "Notice the shadows of leaves or a fence on the ground. Draw their shapes."),
  prompt("af088cb7-12b2-464f-9548-bbb5abc3ed9e", "pattern", "Find a place where a path bends or splits. Draw it."),
  prompt("e95d6603-cb6d-4214-8667-15ed8a320a55", "pattern", "Search for something symmetrical. Draw it."),
  prompt("aa20b031-50ef-483d-8c39-bb5192046fbf", "pattern", "Look out over a garden or park. Draw only the big shapes you see."),
  prompt("77eaa3a3-d85f-437e-85ce-31d8d9d6201a", "pattern", "Spot ripples on water. Draw them."),
  prompt("3a38f2d1-f457-4f5c-86cb-89669698742e", "pattern", "Choose a quilt, rug or tablecloth with a pattern. Draw a small part of it."),
  prompt("c23b9161-0896-424e-a116-303016f3966e", "pattern", "Pick a spot you pass every day. Draw one thing there you never noticed before."),
  prompt("bfa53d42-b67e-4b04-9231-9d79e234c045", "pattern", "Look for a stack of things, like plates, firewood or pots. Draw the stack."),
  prompt("feb6c58f-8e33-4230-bedf-5a4856137127", "pattern", "Notice a row of doors or windows. Draw them, and mark which ones are different from the rest."),
  prompt("16662f9a-7ea3-49fc-b572-e9e1480acccd", "texture", "Find something smaller than your thumb, like a seed or a snail shell. Draw it much bigger than life."),
  prompt("d268cb0e-c36d-4899-a848-7e7d84cd691c", "texture", "Pick one leaf. Draw it big, filling most of your page. Then draw the whole plant small in a corner."),
  prompt("421ba082-d6fa-4966-9f9a-1bddf9e24b09", "texture", "Touch the bark of a tree. Draw the part that felt most interesting."),
  prompt("2e2e95e9-81a0-4232-ad10-e0a87d70c128", "texture", "Look for a stone you can hold. Draw it from two sides."),
  prompt("d1adb3f8-3949-4d60-8df5-29e61d7dea09", "texture", "Search for something worn down by years of use, like a step or a gate latch. Draw the worn part."),
  prompt("9d0d083c-6303-47d7-b125-2b96ef1b0bca", "texture", "Spot something old and something new close together. Draw them side by side."),
  prompt("53b37e32-1924-4300-9e5a-7edfc6b121c5", "texture", "Look down at the ground by your feet. Draw what you see there."),
  prompt("3419b419-e4f4-45d2-b85d-cbca6586bd37", "texture", "Find moss or a mushroom. Draw it."),
  prompt("a5bcb3e9-fd66-4d86-b56f-3d0a5d68174a", "texture", "Choose a feather or a pine cone. Draw as much detail as you can see."),
  prompt("4a6d67d6-ed1a-4345-b257-c33bfb6aed57", "texture", "Look for something soft and something hard near each other. Draw both."),
  prompt("44260bcb-6a04-448b-80bc-11983ecb0b71", "texture", "Spot a crack in a wall or path. Draw the crack and anything growing in it."),
  prompt("dc568816-7ca8-4940-b0eb-a89190323774", "texture", "Find a fuzzy, spiky or waxy leaf. Draw it."),
  prompt("f1bc5865-dc6e-4672-a4aa-8685b267ad90", "texture", "Choose a wooden post or bench. Draw it using just a few lines."),
  prompt("a8e1c713-0e9d-48ff-8d1f-da44c48d2d77", "texture", "Look into a pond, puddle or birdbath. Draw what you see on the water."),
  prompt("99c94235-332e-460c-95ad-850cb0b1d330", "texture", "Search for a tree where a branch has broken off. Draw the spot where it broke."),
  prompt("8f02f54e-3a9a-4b97-8530-08104e88f823", "texture", "Spot something rusty, chipped or peeling. Draw it as it is today."),
  prompt("b1e06eca-d12f-4b81-a524-106d4f4e7197", "texture", "Pick up a fallen twig. Draw every bump and bend."),
  prompt("cc563684-569c-42bd-afbd-21281f21b730", "texture", "Find a flower that is wilting or dying. Draw it."),
  prompt("29d96b58-6d86-4b5a-8b92-739f60f5abdd", "texture", "Look for a basket, rope or straw hat. Draw a small part of the weave."),
  prompt("d5914345-45f8-4592-b03c-7b6b836ad19d", "texture", "Look closely at a nearby garden or patch of greenery. Draw one thing you find there."),
  // Retired prompts. Kept so older seeds still show their prompt.
  prompt("9f26fde4-5dca-412d-a7db-10848adf8bf9", "texture", "Find a texture outdoors that catches your eye.", false),
  prompt("339f0bb7-1ab4-4c7f-8710-51e6040a0430", "texture", "Find the roughest surface you can touch.", false),
  prompt("d6d9142a-8747-4685-ad77-a1c43b1de856", "texture", "Find something soft growing in a hard place.", false),
  prompt("9d3f66ae-a554-47e4-907b-78583436f4e8", "pattern", "Find something that repeats.", false),
  prompt("c68f9527-9f48-435c-a3bf-b44a374c489b", "pattern", "Find lines that lead somewhere.", false),
  prompt("5a43b3e1-20ed-4213-a469-5ed8b0245a36", "pattern", "Find a shape that shows up three times.", false),
  prompt("70e829fb-7d9f-4c39-bdbf-49f0ac995029", "color", "Find the brightest color on your walk.", false),
  prompt("12a849b6-21df-4e00-bd2b-213e6518aefc", "color", "Find two colors that should not match, but do.", false),
  prompt("251ad549-0203-4f54-9ab7-8d1df4fa7fe2", "color", "Find a color you would never wear.", false),
];

const promptsById = new Map(prompts.map((item) => [item.id, item]));

export const getPrompt = (id: PromptId): Prompt | undefined => promptsById.get(id);

export const activePromptsIn = (categoryId: PromptCategoryId): Prompt[] =>
  prompts.filter((item) => item.isActive && item.categoryId === categoryId);
