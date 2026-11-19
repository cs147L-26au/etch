import { File } from "expo-file-system";

import type { FlowerId, Photo } from "@/domain/types";

import type { CapturedPhoto, PhotoRepository } from "../repositories";

import { supabase } from "./client";

export type PhotoRole = "artwork" | "inspo";

/** Private bucket. Paths: {user_id}/{flower_id}/{role}.{ext} */
export const photoBucket = "flower-photos";

// Signed URLs work for one hour. The app asks for a new one 5 minutes before that.
const signedUrlSeconds = 60 * 60;
const refreshMarginMs = 5 * 60 * 1000;

const contentTypes: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  heic: "image/heic",
};

const extensionOf = (uri: string) => {
  const match = /\.([a-zA-Z0-9]+)(?:\?|$)/.exec(uri);
  const extension = match ? match[1].toLowerCase() : "jpg";

  return extension in contentTypes ? extension : "jpg";
};

/** Uploads a captured photo. Safe to call again for the same flower (it replaces the file). */
export const uploadPhoto = async (
  source: CapturedPhoto,
  userId: string,
  flowerId: FlowerId,
  role: PhotoRole,
): Promise<Photo> => {
  const extension = extensionOf(source.uri);
  const path = `${userId}/${flowerId}/${role}.${extension}`;
  const bytes = await new File(source.uri).arrayBuffer();
  const { error } = await supabase.storage
    .from(photoBucket)
    .upload(path, bytes, { contentType: contentTypes[extension], upsert: true });

  if (error) {
    throw error;
  }

  return { path, width: source.width, height: source.height };
};

export const removePhotos = async (paths: string[]) => {
  if (paths.length === 0) {
    return;
  }

  const { error } = await supabase.storage.from(photoBucket).remove(paths);

  if (error) {
    throw error;
  }
};

type CachedUrl = { url: string; expiresAt: number };

export const createPhotoRepository = (): PhotoRepository => {
  const cache = new Map<string, CachedUrl>();

  const fresh = (path: string) => {
    const cached = cache.get(path);

    return cached && cached.expiresAt - refreshMarginMs > Date.now() ? cached.url : null;
  };

  return {
    cachedDisplayUrl: (photo) => fresh(photo.path),

    displayUrls: async (paths) => {
      const result = new Map<string, string>();
      const missing: string[] = [];

      for (const path of new Set(paths)) {
        const url = fresh(path);

        if (url) {
          result.set(path, url);
        } else {
          missing.push(path);
        }
      }

      if (missing.length === 0) {
        return result;
      }

      const { data, error } = await supabase.storage
        .from(photoBucket)
        .createSignedUrls(missing, signedUrlSeconds);

      if (error) {
        throw error;
      }

      const expiresAt = Date.now() + signedUrlSeconds * 1000;

      for (const item of data) {
        if (item.path && item.signedUrl && !item.error) {
          cache.set(item.path, { url: item.signedUrl, expiresAt });
          result.set(item.path, item.signedUrl);
        }
      }

      return result;
    },
  };
};
