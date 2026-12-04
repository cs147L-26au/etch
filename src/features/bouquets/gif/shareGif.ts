import { requireOptionalNativeModule } from "expo";
import { File } from "expo-file-system";
import { Share, TurboModuleRegistry } from "react-native";

import type { Flower } from "@/domain/types";

import { downloadFlowerPhotos, freshShareFolder } from "./flowerPhotos";

/** The GIF alone: expo-sharing, or React Native's share sheet on an older build. */
const shareGifAlone = async (uri: string, title: string) => {
  // A development build made before expo-sharing was added has no native module for it,
  // and importing it would crash the app. There, React Native's own share sheet sends the
  // file instead (iOS only). Rebuild the development app to get expo-sharing.
  if (requireOptionalNativeModule("ExpoSharing")) {
    const Sharing: typeof import("expo-sharing") = require("expo-sharing");

    await Sharing.shareAsync(uri, { mimeType: "image/gif", UTI: "com.compuserve.gif", dialogTitle: title });
  } else {
    await Share.share({ url: uri, title });
  }
};

/**
 * The files for one share sheet: the GIF, then each flower's photos. Null when
 * only the GIF can go: this build has no react-native-share, there are no photos
 * to send, or a photo didn't download.
 */
const filesToShare = async (gifUri: string, flowers: Flower[]): Promise<string[] | null> => {
  // react-native-share is native. A development build made before it was added
  // has no module for it, and importing it would crash the app.
  if (flowers.length === 0 || !TurboModuleRegistry.get("RNShare")) {
    return null;
  }

  try {
    const folder = freshShareFolder();
    const gif = new File(folder, "bouquet.gif");

    new File(gifUri).copy(gif);
    const photos = await downloadFlowerPhotos(flowers, folder);

    return photos.length > 0 ? [gif.uri, ...photos] : null;
  } catch {
    return null;
  }
};

/**
 * Opens the share sheet once the "Making" screen has faded out: the bouquet GIF,
 * then each flower's artwork and inspo photo, in the bouquet's order. Growing
 * flowers send no photos. If the photos can't be had, the GIF goes alone.
 */
const shareGif = async (uri: string, title: string, flowers: Flower[] = []) => {
  const [urls] = await Promise.all([
    filesToShare(uri, flowers),
    new Promise((resolve) => setTimeout(resolve, 350)),
  ]);

  if (urls) {
    const RNShare: typeof import("react-native-share").default = require("react-native-share").default;

    try {
      await RNShare.open({ urls, type: "image/*", title, subject: title, failOnCancel: false });

      return;
    } catch {
      // The sheet with the photos didn't open: the GIF alone still goes out.
    }
  }

  await shareGifAlone(uri, title);
};

export default shareGif;
