import { Colors, ThemeVariantOverrides } from "@/constants/theme";
import { useThemeContext } from "@/contexts/ThemeContext";

function darkenHexColor(hex: string, amount: number): string {
  if (!hex.startsWith("#")) return hex;
  const normalized =
    hex.length === 4
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex;
  const value = normalized.slice(1);
  if (value.length !== 6) return hex;

  const red = parseInt(value.slice(0, 2), 16);
  const green = parseInt(value.slice(2, 4), 16);
  const blue = parseInt(value.slice(4, 6), 16);
  const factor = Math.max(0, Math.min(1, 1 - amount));

  const nextRed = Math.round(red * factor).toString(16).padStart(2, "0");
  const nextGreen = Math.round(green * factor).toString(16).padStart(2, "0");
  const nextBlue = Math.round(blue * factor).toString(16).padStart(2, "0");
  return `#${nextRed}${nextGreen}${nextBlue}`;
}

function lightenHexColor(hex: string, amount: number): string {
  if (!hex.startsWith("#")) return hex;
  const normalized =
    hex.length === 4
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex;
  const value = normalized.slice(1);
  if (value.length !== 6) return hex;

  const red = parseInt(value.slice(0, 2), 16);
  const green = parseInt(value.slice(2, 4), 16);
  const blue = parseInt(value.slice(4, 6), 16);
  const mix = Math.max(0, Math.min(1, amount));

  const nextRed = Math.round(red + (255 - red) * mix)
    .toString(16)
    .padStart(2, "0");
  const nextGreen = Math.round(green + (255 - green) * mix)
    .toString(16)
    .padStart(2, "0");
  const nextBlue = Math.round(blue + (255 - blue) * mix)
    .toString(16)
    .padStart(2, "0");
  return `#${nextRed}${nextGreen}${nextBlue}`;
}

function foregroundTone(hex: string, percent: number): string {
  if (!hex.startsWith("#")) return hex;
  const clamped = Math.max(0, Math.min(100, percent));
  if (clamped === 50) return hex;
  if (clamped < 50) {
    const darkenAmount = (50 - clamped) / 50;
    return darkenHexColor(hex, darkenAmount);
  }
  const lightenAmount = (clamped - 50) / 50;
  return lightenHexColor(hex, lightenAmount);
}

function withHexOpacity(hex: string, percent: number): string {
  if (!hex.startsWith("#")) return hex;
  const normalized =
    hex.length === 4
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex;
  const value = normalized.slice(1);
  if (value.length !== 6) return hex;

  const red = parseInt(value.slice(0, 2), 16);
  const green = parseInt(value.slice(2, 4), 16);
  const blue = parseInt(value.slice(4, 6), 16);
  const alpha = Math.max(0, Math.min(1, percent / 100));
  return `rgba(${red},${green},${blue},${alpha})`;
}

function styleHex(hex: string, tonePercent: number, opacityPercent: number): string {
  const toned = foregroundTone(hex, tonePercent);
  return withHexOpacity(toned, opacityPercent);
}

export function useTheme() {
  const {
    isDarkMode,
    themeVariant,
    backgroundOpacity,
    foregroundOpacity,
    textTone,
    textOpacity,
    fieldTone,
    fieldOpacity,
    iconTone,
    iconOpacity,
    buttonTone,
    buttonOpacity,
    elementTone,
    elementOpacity,
  } = useThemeContext();
  const colorScheme = isDarkMode ? "dark" : "light";
  const mergedTheme = {
    ...Colors[colorScheme],
    ...ThemeVariantOverrides[themeVariant][colorScheme],
  };

  const backgroundDarkenAmount = Math.max(0, Math.min(1, backgroundOpacity / 100));

  const baseTheme = {
    ...mergedTheme,
    backgroundRoot: darkenHexColor(mergedTheme.backgroundRoot, backgroundDarkenAmount),
    backgroundDefault: darkenHexColor(mergedTheme.backgroundDefault, backgroundDarkenAmount),
    backgroundSecondary: darkenHexColor(mergedTheme.backgroundSecondary, backgroundDarkenAmount),
    backgroundTertiary: darkenHexColor(mergedTheme.backgroundTertiary, backgroundDarkenAmount),
  };

  const theme = {
    ...baseTheme,
    backgroundDefault: foregroundTone(baseTheme.backgroundDefault, foregroundOpacity),
    backgroundSecondary: foregroundTone(baseTheme.backgroundSecondary, foregroundOpacity),
    backgroundTertiary: foregroundTone(baseTheme.backgroundTertiary, foregroundOpacity),

    text: styleHex(baseTheme.text, textTone, textOpacity),
    textSecondary: styleHex(baseTheme.textSecondary, textTone, textOpacity),
    link: styleHex(baseTheme.link, textTone, textOpacity),

    inputBackground: styleHex(baseTheme.inputBackground, fieldTone, fieldOpacity),
    inputBorder: styleHex(baseTheme.inputBorder, fieldTone, fieldOpacity),

    tabIconDefault: styleHex(baseTheme.tabIconDefault, iconTone, iconOpacity),
    tabIconSelected: styleHex(baseTheme.tabIconSelected, iconTone, iconOpacity),

    primary: styleHex(baseTheme.primary, buttonTone, buttonOpacity),
    buttonText: styleHex(baseTheme.buttonText, buttonTone, buttonOpacity),
    backgroundAccentStrong: styleHex(baseTheme.backgroundAccentStrong, buttonTone, buttonOpacity),
    backgroundAccentSoft: styleHex(baseTheme.backgroundAccentSoft, buttonTone, buttonOpacity),

    border: styleHex(baseTheme.border, elementTone, elementOpacity),
    cardBorder: styleHex(baseTheme.cardBorder, elementTone, elementOpacity),
    primaryLight: styleHex(baseTheme.primaryLight, elementTone, elementOpacity),
    glassBackground: styleHex(baseTheme.backgroundSecondary, elementTone, elementOpacity),
    successLight: styleHex(baseTheme.successLight, elementTone, elementOpacity),
    warningLight: styleHex(baseTheme.warningLight, elementTone, elementOpacity),
    dangerLight: styleHex(baseTheme.dangerLight, elementTone, elementOpacity),
    hotLeadBg: styleHex(baseTheme.hotLeadBg, elementTone, elementOpacity),
    warmLeadBg: styleHex(baseTheme.warmLeadBg, elementTone, elementOpacity),
    coldLeadBg: styleHex(baseTheme.coldLeadBg, elementTone, elementOpacity),
  };

  return {
    theme,
    isDark: isDarkMode,
    variant: themeVariant,
  };
}
