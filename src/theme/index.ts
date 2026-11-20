import colors from "./colors";

export { colors };
export { fontAssets, fonts, maxScale, textStyles } from "./typography";
export { minTouchTarget, radii, spacing, tabBarHeight } from "./spacing";

// Soft paper shadow used under cards and photos.
export const paperShadow = {
  shadowColor: colors.shadow,
  shadowOpacity: 0.16,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 8 },
  elevation: 4,
} as const;
