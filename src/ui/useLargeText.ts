import { useWindowDimensions } from "react-native";

/** From this system text size on, side-by-side layouts stack (about the first accessibility size). */
export const largeTextFontScale = 1.6;

/**
 * True when the user picked a large text size in system settings (Dynamic Type on
 * iOS, Font size on Android). Rows with art beside text stack then, so the text
 * keeps the full width instead of wrapping into a narrow column.
 */
const useLargeText = (): boolean => useWindowDimensions().fontScale >= largeTextFontScale;

export default useLargeText;
