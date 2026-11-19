import { flowerSpecies, promptCategories, unseededSpeciesId } from "./catalog";
import { addDays, daysBetween, fromLocalDate, localDateOf } from "./dates";
import type { Flower, LocalDate, Prompt, SpeciesId } from "./types";

/** The weekly present arrives on Sunday (getDay() === 0). */
const weeklyPresentWeekday = 0;

export const isGrowing = (flower: Flower): boolean => flower.bloomedAt === null;

export const isVisible = (flower: Flower): boolean => flower.deletedAt === null;

/**
 * The date of the weekly present that blooms a flower planted on `plantedOn`:
 * the next Sunday after the planting day (a flower planted on a Sunday waits
 * for the following Sunday).
 */
export const bloomsOn = (plantedOn: LocalDate): LocalDate => {
  const weekday = fromLocalDate(plantedOn).getDay();
  const daysAhead = (weeklyPresentWeekday - weekday + 7) % 7 || 7;

  return addDays(plantedOn, daysAhead);
};

export const daysUntilBloom = (flower: Flower, today: LocalDate): number =>
  Math.max(0, daysBetween(today, bloomsOn(localDateOf(flower.plantedAt))));

/** The species a new flower gets: from its prompt's category, or the unseeded default. */
export const speciesForPrompt = (prompt: Prompt | undefined): SpeciesId =>
  prompt ? promptCategories[prompt.categoryId].defaultSpeciesId : unseededSpeciesId;

export const speciesName = (speciesId: SpeciesId): string =>
  flowerSpecies[speciesId].displayName;
