import { Colors } from "@/constants/theme";
import { useThemeContext } from "@/contexts/ThemeContext";

export function useTheme() {
  const { isDarkMode } = useThemeContext();
  const colorScheme = isDarkMode ? "dark" : "light";
  const theme = Colors[colorScheme];

  return {
    theme,
    isDark: isDarkMode,
  };
}
