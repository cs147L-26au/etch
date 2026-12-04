import { Directory, File, Paths } from "expo-file-system";

import { photoRepository } from "@/data";
import { isGrowing } from "@/domain/flowerLifecycle";
import type { Flower } from "@/domain/types";

// Everything a share sends is copied here first: react-native-share's Android
// file provider can only read the cache folder.
const shareFolder = () => new Directory(Paths.cache, "bouquet-share");

// A slow network should not hold the share sheet back for long.
const downloadTimeoutMs = 15_000;

const extensionOf = (path: string) => /\.([a-zA-Z0-9]+)$/.exec(path)?.[1].toLowerCase() ?? "jpg";

/** A fresh, empty folder for this share. The last share's files go. */
export const freshShareFolder = (): Directory => {
  const folder = shareFolder();

  if (folder.exists) {
    folder.delete();
  }

  folder.create({ intermediates: true });

  return folder;
};

/**
 * Downloads each flower's artwork and inspo photo into `folder`, in the
 * bouquet's order (flower 1 artwork, flower 1 inspo, flower 2 artwork, ...).
 * Growing flowers are left out: their photos stay hidden until they bloom.
 * All or nothing: throws if any photo fails, so the caller can send the GIF alone.
 */
export const downloadFlowerPhotos = async (flowers: Flower[], folder: Directory): Promise<string[]> => {
  const photos = flowers
    .filter((flower) => !isGrowing(flower))
    .flatMap((flower, index) => [
      { path: flower.artwork.path, name: `flower-${index + 1}-artwork` },
      { path: flower.inspo.path, name: `flower-${index + 1}-inspo` },
    ]);

  if (photos.length === 0) {
    return [];
  }

  const download = async () => {
    const urls = await photoRepository.displayUrls(photos.map((photo) => photo.path));

    return Promise.all(
      photos.map(async (photo) => {
        const url = urls.get(photo.path);

        if (!url) {
          throw new Error(`No URL for ${photo.path}`);
        }

        const file = await File.downloadFileAsync(url, new File(folder, `${photo.name}.${extensionOf(photo.path)}`));

        return file.uri;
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
