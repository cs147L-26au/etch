import Svg, { Circle, G, Path, Rect } from "react-native-svg";

import { colors } from "@/theme";

// Line icons from the design. All are decorative: the control that holds an
// icon carries the accessibility label.
type IconProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

const iconProps = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const SeedlingIcon = ({ size = 22, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M12 21v-8" />
    <Path d="M12 13c0-4 3-6 6-6 0 4-3 6-6 6z" />
    <Path d="M12 15c0-3-2.5-5-5-5 0 3 2.5 5 5 5z" />
  </Svg>
);

export const PencilIcon = ({ size = 22, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M4 20l3-1 11-11-2-2L5 17z" />
    <Path d="M14 8l2 2" />
  </Svg>
);

export const BouquetIcon = ({ size = 22, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Circle cx="9" cy="7" r="2.5" />
    <Circle cx="15" cy="7" r="2.5" />
    <Circle cx="12" cy="4" r="2.5" />
    <Path d="M8 12l4 9 4-9z" />
  </Svg>
);

export const ScissorsIcon = ({ size = 16, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Circle cx="6" cy="6" r="3" />
    <Circle cx="6" cy="18" r="3" />
    <Path d="M8.5 7.5L20 18M8.5 16.5L20 6" />
  </Svg>
);

export const CameraIcon = ({ size = 28, color = colors.onCamera, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M4 8h3l2-3h6l2 3h3v11H4z" />
    <Circle cx="12" cy="13" r="3.5" />
  </Svg>
);

export const PhotoLibraryIcon = ({ size = 22, color = colors.onCamera, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Rect x="3.5" y="5" width="17" height="14" rx="2" />
    <Circle cx="9" cy="10" r="1.6" />
    <Path d="M20.5 16l-5-5-8 8" />
  </Svg>
);

export const CloseIcon = ({ size = 22, color = colors.ink, strokeWidth = 1.8 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);

export const RetakeIcon = ({ size = 18, color = colors.onCamera, strokeWidth = 1.7 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M4 12a8 8 0 0113.7-5.6L20 8.7" />
    <Path d="M20 4v4.7h-4.7" />
    <Path d="M20 12a8 8 0 01-13.7 5.6L4 15.3" />
    <Path d="M4 20v-4.7h4.7" />
  </Svg>
);

export const CheckIcon = ({ size = 16, color = colors.ink, strokeWidth = 2 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M5 12.5l4.5 4.5L19 7.5" />
  </Svg>
);

export const TimerIcon = ({ size = 22, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Circle cx="12" cy="13.5" r="7.5" />
    <Path d="M12 9.5v4l2.5 1.5M10 2.5h4" />
  </Svg>
);

/** Show password: an open eye. */
export const EyeIcon = ({ size = 22, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <Circle cx="12" cy="12" r="3" />
  </Svg>
);

/** Hide password: the eye, crossed out. */
export const EyeOffIcon = ({ size = 22, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M2 12s3.6-7 10-7c2 0 3.7.7 5.1 1.6M22 12s-3.6 7-10 7c-2 0-3.7-.7-5.1-1.6" />
    <Path d="M9.9 9.9a3 3 0 004.2 4.2" />
    <Path d="M3 3l18 18" />
  </Svg>
);

export const LockIcon = ({ size = 14, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Rect x="5" y="11" width="14" height="9" rx="1.5" />
    <Path d="M8 11V8a4 4 0 018 0v3" />
  </Svg>
);

export const ChevronLeftIcon = ({ size = 16, color = colors.ink, strokeWidth = 1.8 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M15 5l-7 7 7 7" />
  </Svg>
);

export const PlusIcon = ({ size = 16, color = colors.ink, strokeWidth = 1.8 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M12 5v14M5 12h14" />
  </Svg>
);

export const ChevronRightIcon = ({ size = 16, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M9 5l7 7-7 7" />
  </Svg>
);

export const TrashIcon = ({ size = 20, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </Svg>
);

export const PinIcon = ({ size = 16, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M12 21s-6-6.2-6-11a6 6 0 0112 0c0 4.8-6 11-6 11z" />
    <Circle cx="12" cy="10" r="2.2" />
  </Svg>
);

export const MapIcon = ({ size = 16, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" />
    <Path d="M9 4v14M15 6v14" />
  </Svg>
);

/** A growing bud with a lock, from the Sketches map (2.8). */
export const GrowingBudIcon = ({ size = 36 }: { size?: number }) => (
  <Svg width={(size * 24) / 29} height={size} viewBox="0 0 24 29">
    <Path d="M10 28 C 10 22, 9 18, 10 14" fill="none" stroke={colors.budStem} strokeWidth={1.6} strokeLinecap="round" />
    <Path d="M10 15 C 4 13, 4 5, 10 1 C 16 5, 16 13, 10 15 Z" fill={colors.budPetal} stroke={colors.ink} strokeWidth={1.2} />
    <Path d="M10 15 C 8 11, 8 6, 10 1" fill="none" stroke={colors.ink} strokeWidth={0.9} />
    <G transform="translate(13 15)">
      <Rect x="0" y="4" width="9" height="7" rx="1.2" fill={colors.cream} stroke={colors.ink} strokeWidth={1.2} />
      <Path d="M2.2 4V2.6a2.3 2.3 0 014.6 0V4" fill="none" stroke={colors.ink} strokeWidth={1.2} />
    </G>
  </Svg>
);

/** The dashed underline under the "etch" wordmark and the active tab. */
export const DashedSquiggle = ({ width = 84 }: { width?: number }) => (
  <Svg width={width} height={12} viewBox="0 0 92 12">
    <Path
      d="M2 7 C 20 2, 40 11, 60 5 S 84 4, 90 7"
      fill="none"
      stroke={colors.inkMuted}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeDasharray="5 4"
    />
  </Svg>
);

export const DashedRule = ({ width = 30 }: { width?: number }) => (
  <Svg width={width} height={6} viewBox={`0 0 ${width} 6`}>
    <Path d={`M2 3h${width - 4}`} stroke={colors.inkMuted} strokeWidth={1.6} strokeLinecap="round" strokeDasharray="4 3" />
  </Svg>
);

export const MessageIcon = ({ size = 24, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M12 4c4.7 0 8.5 3 8.5 6.8s-3.8 6.8-8.5 6.8c-1 0-2-.1-2.9-.4L5 19l.9-3.4C4.4 14.4 3.5 12.7 3.5 10.8 3.5 7 7.3 4 12 4z" />
  </Svg>
);

export const LinkIcon = ({ size = 24, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1.2 1.2" />
    <Path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1.2-1.2" />
  </Svg>
);

export const ChatIcon = ({ size = 24, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Path d="M4.5 19.5l1.2-3.6A8 8 0 1112 20a8 8 0 01-3.9-1z" />
    <Path d="M9 9.5c.3 2 2.5 4.2 4.5 4.5l1-1.2 2 1-.4 1.4c-3.5.4-7.4-3.5-7-7l1.4-.4 1 2z" />
  </Svg>
);

export const MailIcon = ({ size = 24, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Rect x="3.5" y="5.5" width="17" height="13" rx="2" />
    <Path d="M4 7l8 6 8-6" />
  </Svg>
);

export const MoreIcon = ({ size = 24, color = colors.ink, strokeWidth = 1.6 }: IconProps) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" {...iconProps} stroke={color} strokeWidth={strokeWidth}>
    <Circle cx="6" cy="12" r="1.2" />
    <Circle cx="12" cy="12" r="1.2" />
    <Circle cx="18" cy="12" r="1.2" />
  </Svg>
);
