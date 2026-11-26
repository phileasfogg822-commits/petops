import { Platform } from "react-native";

const tintColorLight = "#7C3AED";
const tintColorDark = "#A78BFA";

export const Colors = {
  light: {
    text: "#111827",
    textPrimary: "#111827",
    textSecondary: "#475569",
    buttonText: "#FFFFFF",
    tabIconDefault: "#64748B",
    tabIconSelected: tintColorLight,
    link: "#7C3AED",
    backgroundRoot: "#F3F4FF",
    backgroundDefault: "#FFFFFF",
    backgroundSecondary: "#EEF2FF",
    backgroundTertiary: "#E0E7FF",
    primary: "#7C3AED",
    primaryLight: "#EDE9FE",
    backgroundAccentStrong: "#5B21B6",
    backgroundAccentSoft: "#C4B5FD",
    glassBackground: "rgba(255,255,255,0.82)",
    glassBorder: "rgba(30,41,59,0.14)",
    inputBackground: "#FFFFFF",
    inputBorder: "#C7D2FE",
    success: "#16A34A",
    successLight: "#DCFCE7",
    warning: "#D97706",
    warningLight: "#FEF3C7",
    danger: "#DC2626",
    dangerLight: "#FEE2E2",
    border: "#CBD5E1",
    cardBorder: "#E2E8F0",
    hotLead: "#DC2626",
    hotLeadBg: "#FEE2E2",
    warmLead: "#D97706",
    warmLeadBg: "#FEF3C7",
    coldLead: "#7C3AED",
    coldLeadBg: "#DCFCE7",
  },
  dark: {
    text: "#F8FAFC",
    textPrimary: "#F8FAFC",
    textSecondary: "#A5B4FC",
    buttonText: "#FFFFFF",
    tabIconDefault: "#94A3B8",
    tabIconSelected: tintColorDark,
    link: "#A78BFA",
    backgroundRoot: "#0B1026",
    backgroundDefault: "#111935",
    backgroundSecondary: "#1A2550",
    backgroundTertiary: "#233064",
    primary: "#8B5CF6",
    primaryLight: "#4C1D95",
    backgroundAccentStrong: "#7C3AED",
    backgroundAccentSoft: "#4338CA",
    glassBackground: "rgba(17,25,53,0.78)",
    glassBorder: "rgba(165,180,252,0.30)",
    inputBackground: "rgba(17,25,53,0.88)",
    inputBorder: "#4338CA",
    success: "#22C55E",
    successLight: "#14532D",
    warning: "#F59E0B",
    warningLight: "#78350F",
    danger: "#F87171",
    dangerLight: "#7F1D1D",
    border: "#334155",
    cardBorder: "#3B4C8A",
    hotLead: "#F87171",
    hotLeadBg: "#7F1D1D",
    warmLead: "#FBBF24",
    warmLeadBg: "#78350F",
    coldLead: "#A78BFA",
    coldLeadBg: "#312E81",
  },
};

export type ThemeTone = "light" | "dark";
export type ThemeVariant =
  | "midnightNeon"
  | "glassLuxe"
  | "emberSlate"
  | "oceanPlay";

export const THEME_VARIANT_OPTIONS: Array<{
  key: ThemeVariant;
  label: string;
  description: string;
}> = [
  {
    key: "midnightNeon",
    label: "Midnight Neon",
    description: "Deep indigo + neon violet",
  },
  {
    key: "glassLuxe",
    label: "Glass Luxe",
    description: "Soft glass pastel dashboard",
  },
  {
    key: "emberSlate",
    label: "Ember Slate",
    description: "Dark slate + orange ember",
  },
  {
    key: "oceanPlay",
    label: "Ocean Play",
    description: "Gaming blue with vivid accents",
  },
];

type ThemeColorShape = typeof Colors.light;
type VariantOverride = Partial<ThemeColorShape>;

export const ThemeVariantOverrides: Record<
  ThemeVariant,
  Record<ThemeTone, VariantOverride>
> = {
  midnightNeon: {
    light: {
      text: "#111827",
      textSecondary: "#475569",
      tabIconDefault: "#64748B",
      tabIconSelected: "#7C3AED",
      link: "#7C3AED",
      backgroundRoot: "#F3F4FF",
      backgroundDefault: "#FFFFFF",
      backgroundSecondary: "#EEF2FF",
      backgroundTertiary: "#E0E7FF",
      primary: "#7C3AED",
      primaryLight: "#EDE9FE",
      backgroundAccentStrong: "#5B21B6",
      backgroundAccentSoft: "#C4B5FD",
      inputBorder: "#C7D2FE",
      border: "#CBD5E1",
      cardBorder: "#E2E8F0",
      coldLead: "#7C3AED",
    },
    dark: {
      text: "#F8FAFC",
      textSecondary: "#A5B4FC",
      tabIconDefault: "#94A3B8",
      tabIconSelected: "#A78BFA",
      link: "#A78BFA",
      backgroundRoot: "#0B1026",
      backgroundDefault: "#111935",
      backgroundSecondary: "#1A2550",
      backgroundTertiary: "#233064",
      primary: "#8B5CF6",
      primaryLight: "#4C1D95",
      backgroundAccentStrong: "#7C3AED",
      backgroundAccentSoft: "#4338CA",
      inputBorder: "#4338CA",
      border: "#334155",
      cardBorder: "#3B4C8A",
      coldLead: "#A78BFA",
      coldLeadBg: "#312E81",
    },
  },
  glassLuxe: {
    light: {
      text: "#1F2937",
      textSecondary: "#6B7280",
      tabIconDefault: "#9CA3AF",
      tabIconSelected: "#7C3AED",
      link: "#7C3AED",
      backgroundRoot: "#F7F7FC",
      backgroundDefault: "#FFFFFF",
      backgroundSecondary: "#F1F2FA",
      backgroundTertiary: "#EAECF8",
      primary: "#7C3AED",
      primaryLight: "#F3E8FF",
      backgroundAccentStrong: "#6D28D9",
      backgroundAccentSoft: "#DDD6FE",
      glassBackground: "rgba(255,255,255,0.9)",
      glassBorder: "rgba(139,92,246,0.25)",
      inputBorder: "#C4B5FD",
      border: "#E5E7EB",
      cardBorder: "#E6E8F2",
      coldLead: "#6366F1",
      coldLeadBg: "#E0E7FF",
    },
    dark: {
      text: "#EEF2FF",
      textSecondary: "#C4B5FD",
      tabIconDefault: "#A78BFA",
      tabIconSelected: "#F5D0FE",
      link: "#C084FC",
      backgroundRoot: "#15152B",
      backgroundDefault: "#1B1C38",
      backgroundSecondary: "#25274B",
      backgroundTertiary: "#2D315B",
      primary: "#A855F7",
      primaryLight: "#581C87",
      backgroundAccentStrong: "#7E22CE",
      backgroundAccentSoft: "#6D28D9",
      glassBackground: "rgba(27,28,56,0.78)",
      glassBorder: "rgba(216,180,254,0.28)",
      inputBorder: "#7C3AED",
      border: "#373A6A",
      cardBorder: "#434A83",
      coldLead: "#818CF8",
      coldLeadBg: "#312E81",
    },
  },
  emberSlate: {
    light: {
      text: "#1F2937",
      textSecondary: "#4B5563",
      tabIconDefault: "#6B7280",
      tabIconSelected: "#EA580C",
      link: "#EA580C",
      backgroundRoot: "#F8F6F3",
      backgroundDefault: "#FFFFFF",
      backgroundSecondary: "#F1ECE6",
      backgroundTertiary: "#E8DFD3",
      primary: "#EA580C",
      primaryLight: "#FFEDD5",
      backgroundAccentStrong: "#C2410C",
      backgroundAccentSoft: "#FDBA74",
      inputBorder: "#F59E0B",
      border: "#D6D3D1",
      cardBorder: "#E7E5E4",
      coldLead: "#0EA5E9",
      coldLeadBg: "#E0F2FE",
    },
    dark: {
      text: "#F3F4F6",
      textSecondary: "#9CA3AF",
      tabIconDefault: "#9CA3AF",
      tabIconSelected: "#FB923C",
      link: "#FB923C",
      backgroundRoot: "#111315",
      backgroundDefault: "#181B20",
      backgroundSecondary: "#20242B",
      backgroundTertiary: "#2A303A",
      primary: "#F97316",
      primaryLight: "#7C2D12",
      backgroundAccentStrong: "#EA580C",
      backgroundAccentSoft: "#9A3412",
      inputBorder: "#C2410C",
      border: "#374151",
      cardBorder: "#4B5563",
      coldLead: "#38BDF8",
      coldLeadBg: "#0C4A6E",
    },
  },
  oceanPlay: {
    light: {
      text: "#0F172A",
      textSecondary: "#475569",
      tabIconDefault: "#64748B",
      tabIconSelected: "#2563EB",
      link: "#2563EB",
      backgroundRoot: "#EEF4FF",
      backgroundDefault: "#FFFFFF",
      backgroundSecondary: "#E4EEFF",
      backgroundTertiary: "#D8E7FF",
      primary: "#2563EB",
      primaryLight: "#DBEAFE",
      backgroundAccentStrong: "#1D4ED8",
      backgroundAccentSoft: "#93C5FD",
      inputBorder: "#93C5FD",
      border: "#C7D2FE",
      cardBorder: "#DBEAFE",
      coldLead: "#06B6D4",
      coldLeadBg: "#CFFAFE",
    },
    dark: {
      text: "#E0F2FE",
      textSecondary: "#93C5FD",
      tabIconDefault: "#60A5FA",
      tabIconSelected: "#22D3EE",
      link: "#38BDF8",
      backgroundRoot: "#071226",
      backgroundDefault: "#0D1B36",
      backgroundSecondary: "#14284D",
      backgroundTertiary: "#1B3363",
      primary: "#3B82F6",
      primaryLight: "#1E3A8A",
      backgroundAccentStrong: "#2563EB",
      backgroundAccentSoft: "#0EA5E9",
      inputBorder: "#2563EB",
      border: "#334155",
      cardBorder: "#3B82F6",
      coldLead: "#22D3EE",
      coldLeadBg: "#164E63",
    },
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 24,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  inputHeight: 52,
  buttonHeight: 50,
};

// Global Button Standard - Applied app-wide to all buttons
export const ButtonStandard = {
  // Fixed height for all buttons
  height: 50,
  // Horizontal padding (left + right)
  paddingHorizontal: 20,
  // Vertical padding (top + bottom)
  paddingVertical: 10,
  // Minimum width ensures short labels (OK, Yes) still respect spacing
  minWidth: 112, // Approximately 6 character width at body font size
  // Border radius for all buttons
  borderRadius: 14,
  // Font weight
  fontWeight: "600" as const,
  // Font size
  fontSize: 15,
  // Line height
  lineHeight: 22,
};

export const BorderRadius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  "2xl": 30,
  "3xl": 36,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: "700" as const,
  },
  h3: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 19,
    lineHeight: 27,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "400" as const,
  },
  link: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500" as const,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
