import { useMemo } from "react";

import { getPrompt, promptCategories } from "@/domain/catalog";
import { bloomsOn, isGrowing } from "@/domain/flowerLifecycle";
import type { Flower, Prompt, Seed } from "@/domain/types";
import { useFlowers } from "@/state/FlowersProvider";
import { useTodaySeedPacket } from "@/state/SeedPacketProvider";

export type HomeSeed = {
  seed: Seed;
  prompt: Prompt;
  categoryName: string;
  /** The flower grown from this seed, if the user planted it. */
  plantedFlower: Flower | null;
};

/** Today's packet and seeds for Home. Planted seeds move to the end (H.2). */
const useHomeSeeds = () => {
  const { today, packet, seeds, loading, error, reload, openPacket } = useTodaySeedPacket();
  const { flowers } = useFlowers();

  const homeSeeds = useMemo(() => {
    const items = seeds.flatMap((seed): HomeSeed[] => {
      const prompt = getPrompt(seed.promptId);

      if (!prompt) {
        return [];
      }

      return [
        {
          seed,
          prompt,
          categoryName: promptCategories[prompt.categoryId].displayName,
          plantedFlower: flowers.find((flower) => flower.seedId === seed.id) ?? null,
        },
      ];
    });

    return [
      ...items.filter((item) => item.plantedFlower === null),
      ...items.filter((item) => item.plantedFlower !== null),
    ];
  }, [seeds, flowers]);

  const growingCount = flowers.filter(isGrowing).length;

  return {
    today,
    packet,
    isOpen: packet?.openedAt != null,
    seeds: homeSeeds,
    growingCount,
    nextPresentOn: bloomsOn(today),
    loading,
    error,
    reload,
    openPacket,
  };
};

export default useHomeSeeds;
