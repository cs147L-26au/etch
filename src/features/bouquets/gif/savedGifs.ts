import { Directory, File, Paths } from "expo-file-system";

import type { DeliveryId } from "@/domain/types";

// GIFs that were sent, kept on this device (not the cache, which the system may
// clear) so "Share the GIF again" opens the share sheet right away.
const folder = () => new Directory(Paths.document, "bouquet-gifs");

const fileFor = (deliveryId: DeliveryId) => new File(folder(), `${deliveryId}.gif`);

/** Keeps a copy of the GIF sent with `deliveryId`. Never throws: losing the copy only means making it again. */
export const keepGif = (uri: string, deliveryId: DeliveryId) => {
  try {
    folder().create({ idempotent: true, intermediates: true });
    new File(uri).copy(fileFor(deliveryId));
  } catch {
    // Best effort.
  }
};

/** Drops the kept GIF (its name changed), so the next share makes a new one. */
export const forgetGif = (deliveryId: DeliveryId) => {
  try {
    const file = fileFor(deliveryId);

    if (file.exists) {
      file.delete();
    }
  } catch {
    // Best effort.
  }
};

/** The kept GIF for `deliveryId`, or null if this device has none. */
export const savedGifUri = (deliveryId: DeliveryId): string | null => {
  try {
    const file = fileFor(deliveryId);

    return file.exists ? file.uri : null;
  } catch {
    return null;
  }
};
