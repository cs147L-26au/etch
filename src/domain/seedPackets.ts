import { activePromptsIn, packetCategoryOrder } from "./catalog";
import { daysBetween } from "./dates";
import type { LocalDate, Prompt, Seed } from "./types";

export const seedsPerPacket = packetCategoryOrder.length;

/** A fixed day 0 for rotating prompts. Any date works; it only has to stay the same. */
const rotationEpoch: LocalDate = "2026-01-01";

/**
 * The prompts for one day's packet: one prompt per category, in a fixed order.
 * The choice rotates by date, so each day shows different prompts and the
 * same date always shows the same prompts.
 */
export const promptsForDay = (issuedOn: LocalDate): Prompt[] => {
  const dayIndex = Math.max(0, daysBetween(rotationEpoch, issuedOn));

  return packetCategoryOrder.flatMap((categoryId) => {
    const options = activePromptsIn(categoryId);

    return options.length > 0 ? [options[dayIndex % options.length]] : [];
  });
};

/** The next per-user seed number (Nº). The first seed is Nº 1. */
export const nextSeedNumber = (existingSeeds: Seed[]): number =>
  existingSeeds.reduce((highest, seed) => Math.max(highest, seed.number), 0) + 1;

/** "Nº 014" */
export const formatSeedNumber = (number: number): string =>
  `Nº ${String(number).padStart(3, "0")}`;
