import { Directory, File, Paths } from "expo-file-system";

import { photoRepository } from "@/data";
import { isGrowing } from "@/domain/flowerLifecycle";
import type { Flower } from "@/domain/types";

/** One flower's photos, downloaded to this device, for a frame of the GIF. */
export type FlowerPhotoPair = {
  artworkUri: string;
  inspoUri: string;
  placeName: string | null;
};

// The photos are only needed while the GIF is made, so they go in the cache.
const photoFolder = () => new Directory(Paths.cache, "bouquet-gif-photos");

// A slow network should not hold the GIF back for long.
const downloadTimeoutMs = 15_000;

const extensionOf = (path: string) => /\.([a-zA-Z0-9]+)$/.exec(path)?.[1].toLowerCase() ?? "jpg";

/**
 * Downloads each flower's artwork and inspo photo, in the bouquet's order.
 * Growing flowers are left out: their photos stay hidden until they bloom.
 * All or nothing: throws if any photo fails, so the GIF goes out with the
 * bouquet alone rather than with some flowers missing.
 */
export const downloadFlowerPhotos = async (flowers: Flower[]): Promise<FlowerPhotoPair[]> => {
  const bloomed = flowers.filter((flower) => !isGrowing(flower));

  if (bloomed.length === 0) {
    return [];
  }

  const folder = photoFolder();

  // The last GIF's photos go.
  if (folder.exists) {
    folder.delete();
  }

  folder.create({ intermediates: true });

  const download = async () => {
    const paths = bloomed.flatMap((flower) => [flower.artwork.path, flower.inspo.path]);
    const urls = await photoRepository.displayUrls(paths);

    const save = async (path: string, name: string) => {
      const url = urls.get(path);

      if (!url) {
        throw new Error(`No URL for ${path}`);
      }

      const file = await File.downloadFileAsync(url, new File(folder, `${name}.${extensionOf(path)}`));

      return file.uri;
    };

    return Promise.all(
      bloomed.map(async (flower, index) => {
        const [artworkUri, inspoUri] = await Promise.all([
          save(flower.artwork.path, `flower-${index + 1}-artwork`),
          save(flower.inspo.path, `flower-${index + 1}-inspo`),
        ]);

        return { artworkUri, inspoUri, placeName: flower.placeName };
      }),
    );
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Photo download timed out")), downloadTimeoutMs);
  });

  try {
    return await Promise.race([download(), timeout]);
  } finally {
    clearTimeout(timer);
  }
};
