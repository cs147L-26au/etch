import { useEffect, useState } from "react";

import { seedPacketRepository } from "@/data";
import { getPrompt, promptCategories } from "@/domain/catalog";
import type { Flower, FlowerId, SeedId } from "@/domain/types";

/**
 * The seed category name of each flower ("Texture"), or null for a flower
 * planted without a seed. Loads the seeds the flowers came from.
 */
const useFlowerCategories = (flowers: Flower[]): Map<FlowerId, string | null> => {
  const [categories, setCategories] = useState<Map<FlowerId, string | null>>(new Map());

  useEffect(() => {
    let cancelled = false;
    const seedIds = flowers.flatMap((flower): SeedId[] => (flower.seedId ? [flower.seedId] : []));

    void seedPacketRepository
      .getSeeds(seedIds)
      .then((seeds) => {
        if (cancelled) {
          return;
        }

        const seedsById = new Map(seeds.map((seed) => [seed.id, seed]));

        setCategories(
          new Map(
            flowers.map((flower) => {
              const seed = flower.seedId ? seedsById.get(flower.seedId) : undefined;
              const prompt = seed ? getPrompt(seed.promptId) : undefined;

              return [flower.id, prompt ? promptCategories[prompt.categoryId].displayName : null];
            }),
          ),
        );
      })
      .catch(() => {
        // Categories are extra detail; the list still works without them.
      });

    return () => {
      cancelled = true;
    };
  }, [flowers]);

  return categories;
};

export default useFlowerCategories;
