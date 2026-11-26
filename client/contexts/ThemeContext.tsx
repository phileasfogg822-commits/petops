import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { type ThemeVariant, THEME_VARIANT_OPTIONS } from "@/constants/theme";

type ThemeMode = "light" | "dark";

const THEME_SETTINGS_STORAGE_KEY = "@petclinic/theme_settings_v1";
const THEME_PRESET_STORAGE_KEY = "@petclinic/theme_preset_v1";

type ThemeSettings = {
  themeMode: ThemeMode;
  themeVariant: ThemeVariant;
  backgroundOpacity: number;
  foregroundOpacity: number;
  textTone: number;
  textOpacity: number;
  fieldTone: number;
  fieldOpacity: number;
  iconTone: number;
  iconOpacity: number;
  buttonTone: number;
  buttonOpacity: number;
  elementTone: number;
  elementOpacity: number;
};

const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  themeMode: "light",
  themeVariant: "oceanPlay",
  backgroundOpacity: 8,
  foregroundOpacity: 90,
  textTone: 50,
  textOpacity: 100,
  fieldTone: 50,
  fieldOpacity: 100,
  iconTone: 50,
  iconOpacity: 100,
  buttonTone: 50,
  buttonOpacity: 100,
  elementTone: 50,
  elementOpacity: 100,
};

interface ThemeContextType {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  isDarkMode: boolean;
  themeVariant: ThemeVariant;
  setThemeVariant: (variant: ThemeVariant) => void;
  backgroundOpacity: number;
  setBackgroundOpacity: (opacity: number) => void;
  foregroundOpacity: number;
  setForegroundOpacity: (opacity: number) => void;
  textTone: number;
  setTextTone: (value: number) => void;
  textOpacity: number;
  setTextOpacity: (value: number) => void;
  fieldTone: number;
  setFieldTone: (value: number) => void;
  fieldOpacity: number;
  setFieldOpacity: (value: number) => void;
  iconTone: number;
  setIconTone: (value: number) => void;
  iconOpacity: number;
  setIconOpacity: (value: number) => void;
  buttonTone: number;
  setButtonTone: (value: number) => void;
  buttonOpacity: number;
  setButtonOpacity: (value: number) => void;
  elementTone: number;
  setElementTone: (value: number) => void;
  elementOpacity: number;
  setElementOpacity: (value: number) => void;
  resetThemeSettings: () => void;
  saveThemePreset: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(DEFAULT_THEME_SETTINGS.themeMode);
  const [themeVariant, setThemeVariantState] = useState<ThemeVariant>(DEFAULT_THEME_SETTINGS.themeVariant);
  const [backgroundOpacity, setBackgroundOpacityState] = useState<number>(DEFAULT_THEME_SETTINGS.backgroundOpacity);
  const [foregroundOpacity, setForegroundOpacityState] = useState<number>(DEFAULT_THEME_SETTINGS.foregroundOpacity);
  const [textTone, setTextToneState] = useState<number>(DEFAULT_THEME_SETTINGS.textTone);
  const [textOpacity, setTextOpacityState] = useState<number>(DEFAULT_THEME_SETTINGS.textOpacity);
  const [fieldTone, setFieldToneState] = useState<number>(DEFAULT_THEME_SETTINGS.fieldTone);
  const [fieldOpacity, setFieldOpacityState] = useState<number>(DEFAULT_THEME_SETTINGS.fieldOpacity);
  const [iconTone, setIconToneState] = useState<number>(DEFAULT_THEME_SETTINGS.iconTone);
  const [iconOpacity, setIconOpacityState] = useState<number>(DEFAULT_THEME_SETTINGS.iconOpacity);
  const [buttonTone, setButtonToneState] = useState<number>(DEFAULT_THEME_SETTINGS.buttonTone);
  const [buttonOpacity, setButtonOpacityState] = useState<number>(DEFAULT_THEME_SETTINGS.buttonOpacity);
  const [elementTone, setElementToneState] = useState<number>(DEFAULT_THEME_SETTINGS.elementTone);
  const [elementOpacity, setElementOpacityState] = useState<number>(DEFAULT_THEME_SETTINGS.elementOpacity);
  const [hasLoadedStoredSettings, setHasLoadedStoredSettings] = useState(false);

  const clampPercent = (value: number) => Math.max(0, Math.min(100, value));

  const applySettings = (settings: ThemeSettings) => {
    setThemeModeState(settings.themeMode);
    setThemeVariantState(settings.themeVariant);
    setBackgroundOpacityState(clampPercent(settings.backgroundOpacity));
    setForegroundOpacityState(clampPercent(settings.foregroundOpacity));
    setTextToneState(clampPercent(settings.textTone));
    setTextOpacityState(clampPercent(settings.textOpacity));
    setFieldToneState(clampPercent(settings.fieldTone));
    setFieldOpacityState(clampPercent(settings.fieldOpacity));
    setIconToneState(clampPercent(settings.iconTone));
    setIconOpacityState(clampPercent(settings.iconOpacity));
    setButtonToneState(clampPercent(settings.buttonTone));
    setButtonOpacityState(clampPercent(settings.buttonOpacity));
    setElementToneState(clampPercent(settings.elementTone));
    setElementOpacityState(clampPercent(settings.elementOpacity));
  };

  useEffect(() => {
    let isMounted = true;

    const loadStoredSettings = async () => {
      try {
        const raw = await AsyncStorage.getItem(THEME_SETTINGS_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<ThemeSettings>;
        const options = THEME_VARIANT_OPTIONS.map((option) => option.key);
        const nextSettings: ThemeSettings = {
          ...DEFAULT_THEME_SETTINGS,
          ...parsed,
          themeMode: parsed.themeMode === "dark" ? "dark" : "light",
          themeVariant: options.includes(parsed.themeVariant as ThemeVariant)
            ? (parsed.themeVariant as ThemeVariant)
            : DEFAULT_THEME_SETTINGS.themeVariant,
        };
        if (isMounted) {
          applySettings(nextSettings);
        }
      } catch (error) {
        console.warn("Failed to load theme settings:", error);
      } finally {
        if (isMounted) {
          setHasLoadedStoredSettings(true);
        }
      }
    };

    loadStoredSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hasLoadedStoredSettings) return;
    const persistSettings = async () => {
      const nextSettings: ThemeSettings = {
        themeMode,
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
      };
      try {
        await AsyncStorage.setItem(THEME_SETTINGS_STORAGE_KEY, JSON.stringify(nextSettings));
      } catch (error) {
        console.warn("Failed to persist theme settings:", error);
      }
    };

    persistSettings();
  }, [
    hasLoadedStoredSettings,
    themeMode,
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
  ]);

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
  };

  const setThemeVariant = (variant: ThemeVariant) => {
    const options = THEME_VARIANT_OPTIONS.map((option) => option.key);
    if (options.includes(variant)) {
      setThemeVariantState(variant);
      return;
    }
    setThemeVariantState(DEFAULT_THEME_SETTINGS.themeVariant);
  };

  const setBackgroundOpacity = (opacity: number) => {
    setBackgroundOpacityState(clampPercent(opacity));
  };

  const setForegroundOpacity = (opacity: number) => {
    setForegroundOpacityState(clampPercent(opacity));
  };

  const setTextTone = (value: number) => setTextToneState(clampPercent(value));
  const setTextOpacity = (value: number) => setTextOpacityState(clampPercent(value));
  const setFieldTone = (value: number) => setFieldToneState(clampPercent(value));
  const setFieldOpacity = (value: number) => setFieldOpacityState(clampPercent(value));
  const setIconTone = (value: number) => setIconToneState(clampPercent(value));
  const setIconOpacity = (value: number) => setIconOpacityState(clampPercent(value));
  const setButtonTone = (value: number) => setButtonToneState(clampPercent(value));
  const setButtonOpacity = (value: number) => setButtonOpacityState(clampPercent(value));
  const setElementTone = (value: number) => setElementToneState(clampPercent(value));
  const setElementOpacity = (value: number) => setElementOpacityState(clampPercent(value));

  const resetThemeSettings = () => {
    applySettings(DEFAULT_THEME_SETTINGS);
  };

  const saveThemePreset = async () => {
    const preset: ThemeSettings = {
      themeMode,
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
    };

    await AsyncStorage.setItem(THEME_PRESET_STORAGE_KEY, JSON.stringify(preset));
    await AsyncStorage.setItem(THEME_SETTINGS_STORAGE_KEY, JSON.stringify(preset));
  };

  const isDarkMode = themeMode === "dark";

  return (
    <ThemeContext.Provider
      value={{
        themeMode,
        setThemeMode,
        isDarkMode,
        themeVariant,
        setThemeVariant,
        backgroundOpacity,
        setBackgroundOpacity,
        foregroundOpacity,
        setForegroundOpacity,
        textTone,
        setTextTone,
        textOpacity,
        setTextOpacity,
        fieldTone,
        setFieldTone,
        fieldOpacity,
        setFieldOpacity,
        iconTone,
        setIconTone,
        iconOpacity,
        setIconOpacity,
        buttonTone,
        setButtonTone,
        buttonOpacity,
        setButtonOpacity,
        elementTone,
        setElementTone,
        elementOpacity,
        setElementOpacity,
        resetThemeSettings,
        saveThemePreset,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeContext() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useThemeContext must be used within a ThemeProvider");
  }
  return context;
}
