import { requireOptionalNativeModule } from "expo";
import { Share } from "react-native";

/** Opens the share sheet with the GIF, once the "Making" screen has faded out. */
const shareGif = async (uri: string, title: string) => {
  await new Promise((resolve) => setTimeout(resolve, 350));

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

export default shareGif;
