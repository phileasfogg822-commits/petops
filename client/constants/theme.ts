import { Platform } from "react-native";

const tintColorLight = "#2563EB";
const tintColorDark = "#3B82F6";

export const Colors = {
  light: {
    text: "#11181C",
    textSecondary: "#687076",
    buttonText: "#FFFFFF",
    tabIconDefault: "#687076",
    tabIconSelected: tintColorLight,
    link: "#2563EB",
    backgroundRoot: "#FFFFFF",
    backgroundDefault: "#F8FAFC",
    backgroundSecondary: "#F1F5F9",
    backgroundTertiary: "#E2E8F0",
    primary: "#2563EB",
    primaryLight: "#DBEAFE",
    success: "#22C55E",
    successLight: "#DCFCE7",
    warning: "#F97316",
    warningLight: "#FFEDD5",
    danger: "#EF4444",
    dangerLight: "#FEE2E2",
    border: "#E2E8F0",
    cardBorder: "#E2E8F0",
    hotLead: "#EF4444",
    hotLeadBg: "#FEE2E2",
    warmLead: "#F97316",
    warmLeadBg: "#FFEDD5",
    coldLead: "#2563EB",
    coldLeadBg: "#DBEAFE",
  },
  dark: {
    text: "#ECEDEE",
    textSecondary: "#9BA1A6",
    buttonText: "#FFFFFF",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: tintColorDark,
    link: "#3B82F6",
    backgroundRoot: "#0F172A",
    backgroundDefault: "#1E293B",
    backgroundSecondary: "#334155",
    backgroundTertiary: "#475569",
    primary: "#3B82F6",
    primaryLight: "#1E3A5F",
    success: "#22C55E",
    successLight: "#14532D",
    warning: "#F97316",
    warningLight: "#7C2D12",
    danger: "#EF4444",
    dangerLight: "#7F1D1D",
    border: "#334155",
    cardBorder: "#334155",
    hotLead: "#F87171",
    hotLeadBg: "#7F1D1D",
    warmLead: "#FB923C",
    warmLeadBg: "#7C2D12",
    coldLead: "#60A5FA",
    coldLeadBg: "#1E3A5F",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  inputHeight: 48,
  buttonHeight: 52,
};

// Global Button Standard - Applied app-wide to all buttons
export const ButtonStandard = {
  // Fixed height for all buttons
  height: 52,
  // Horizontal padding (left + right)
  paddingHorizontal: 24,
  // Vertical padding (top + bottom)
  paddingVertical: 12,
  // Minimum width ensures short labels (OK, Yes) still respect spacing
  minWidth: 120, // Approximately 6 character width at body font size
  // Border radius for all buttons
  borderRadius: 12,
  // Font weight
  fontWeight: "600" as const,
  // Font size
  fontSize: 16,
  // Line height
  lineHeight: 24,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  "2xl": 40,
  "3xl": 50,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "700" as const,
  },
  h3: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    lineHeight: 20,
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
