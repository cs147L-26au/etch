import { useEffect, useState } from "react";
import type { ImageSourcePropType } from "react-native";

import { photoRepository } from "@/data";
import type { Photo } from "@/domain/types";

// Screens often show several photos at once. Requests in the same tick go to
// the server as one batch.
let pending: { path: string; resolve: (url: string | null) => void; reject: (error: unknown) => void }[] = [];
let scheduled = false;

const flush = async () => {
  const batch = pending;

  pending = [];
  scheduled = false;

  try {
    const urls = await photoRepository.displayUrls(batch.map((item) => item.path));

    batch.forEach((item) => item.resolve(urls.get(item.path) ?? null));
  } catch (error) {
    batch.forEach((item) => item.reject(error));
  }
};

const requestUrl = (path: string) =>
  new Promise<string | null>((resolve, reject) => {
    pending.push({ path, resolve, reject });

    if (!scheduled) {
      scheduled = true;
      queueMicrotask(() => void flush());
    }
  });

export type PhotoSourceState = {
  source: ImageSourcePropType | null;
  failed: boolean;
};

/** The image source for a stored photo. Photos are private, so this asks for a signed URL. */
const usePhotoSource = (photo: Photo): PhotoSourceState => {
  const cached = photoRepository.cachedDisplayUrl(photo);
  const [url, setUrl] = useState<string | null>(cached);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const known = photoRepository.cachedDisplayUrl(photo);

    if (known) {
      setUrl(known);
      return;
    }

    setFailed(false);
    requestUrl(photo.path)
      .then((next) => {
        if (active) {
          setUrl(next);
          setFailed(next === null);
        }
      })
      .catch(() => {
        if (active) {
          setFailed(true);
        }
      });

    return () => {
      active = false;
    };
    // The path identifies the photo. The object can change on every render.
  }, [photo.path]);

  return { source: url ? { uri: url } : null, failed };
};

export default usePhotoSource;
