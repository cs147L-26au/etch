import { flowerSpecies, promptCategories, unseededSpeciesId } from "./catalog";
import type { Flower, Prompt, SpeciesId } from "./types";

/** The weekly present arrives on Sunday (getDay() === 0) at 9:00 am, the user's local time. */
const weeklyPresentWeekday = 0;
const weeklyPresentHour = 9;

/** Locked: the flower waits for its weekly present. Unlocks when that present opens. */
export const isGrowing = (flower: Flower): boolean => flower.bloomedAt === null;

export const isVisible = (flower: Flower): boolean => flower.deletedAt === null;

/**
 * The first weekly present strictly after `moment`: the next Sunday at 9:00 am.
 * A flower planted on Sunday at 8:59 am joins that morning's present; one planted
 * at 9:00 am or later waits for the following Sunday.
 */
export const nextPresentAfter = (moment: Date): Date => {
  const present = new Date(moment);
  const daysAhead = (weeklyPresentWeekday - moment.getDay() + 7) % 7;

  // setDate and setHours keep local time across daylight saving changes.
  present.setDate(present.getDate() + daysAhead);
  present.setHours(weeklyPresentHour, 0, 0, 0);

  if (present.getTime() <= moment.getTime()) {
    present.setDate(present.getDate() + 7);
  }

  return present;
};

/** When the week of a present began: the Sunday 9:00 am before `arrivesAt`. */
export const presentWeekStart = (arrivesAt: Date): Date => {
  const start = new Date(arrivesAt);

  start.setDate(start.getDate() - 7);

  return start;
};

/** When the weekly present that holds this flower arrives (and the flower can bloom). */
export const presentArrivalFor = (flower: Flower): Date =>
  nextPresentAfter(new Date(flower.plantedAt));

/** The species a new flower gets: from its prompt's category, or the unseeded default. */
export const speciesForPrompt = (prompt: Prompt | undefined): SpeciesId =>
  prompt ? promptCategories[prompt.categoryId].defaultSpeciesId : unseededSpeciesId;

export const speciesName = (speciesId: SpeciesId): string =>
  flowerSpecies[speciesId].displayName;
