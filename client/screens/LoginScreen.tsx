import React, { useEffect, useMemo, useState } from "react";
import { View, StyleSheet, Pressable, Image, KeyboardAvoidingView, Platform, Alert, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { BlurView } from "expo-blur";

import { ThemedText } from "@/components/ThemedText";
import { ThemedTextInput } from "@/components/ThemedTextInput";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getApiUrl } from "@/lib/query-client";

interface LoginScreenProps {
  onLoginSuccess: (doctor: any, token: string) => void;
}

const COLLAGE_IMAGE_COUNT = 20;

function shuffleIndices(length: number): number[] {
  const values = Array.from({ length }, (_, index) => index);
  for (let index = values.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [values[index], values[swapIndex]] = [values[swapIndex], values[index]];
  }
  return values;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { theme } = useTheme();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [tileOrder, setTileOrder] = useState<number[]>(() => shuffleIndices(COLLAGE_IMAGE_COUNT));
  const [failedImages, setFailedImages] = useState<Record<number, true>>({});
  const [appVersion, setAppVersion] = useState<string>("");

  const isWideScreen = width >= 1024;
  const formWidth = isWideScreen ? Math.min(440, width * 0.28) : Math.min(420, Math.max(300, width - Spacing["3xl"]));

  const collageImageUrls = useMemo(() => {
    return Array.from({ length: COLLAGE_IMAGE_COUNT }, (_, index) => {
      const imageNumber = String(index + 1).padStart(2, "0");
      return `/login-collage/pet-${imageNumber}.jpg`;
    });
  }, []);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setTileOrder(shuffleIndices(COLLAGE_IMAGE_COUNT));
    }, 2000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  // Desktop build stamp: server/public/version.json is written at build time
  // (scripts/write-version-json.js). Absent on the live website, in which
  // case the footer stays as it was — the fetch failure is silent by design.
  useEffect(() => {
    let cancelled = false;
    fetch(`${getApiUrl()}/version.json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && data.version) {
          setAppVersion(data.buildSha ? `PetOps v${data.version} · build ${data.buildSha}` : `PetOps v${data.version}`);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert("Required", "Please enter username and password");
      return;
    }

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const response = await fetch(`${getApiUrl()}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Login Failed", data.error || "Invalid credentials");
        return;
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onLoginSuccess(data.doctor, data.token);
    } catch (error) {
      console.error("Login error:", error);
      Alert.alert("Error", "Could not connect to server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const [isDemoLoading, setIsDemoLoading] = useState(false);

  // Passwordless demo login (desktop): signs straight into the demo clinic.
  const handleDemoLogin = async () => {
    setIsDemoLoading(true);
    try {
      const response = await fetch(`${getApiUrl()}/api/auth/demo`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) {
        Alert.alert("Demo unavailable", data.error || "The demo clinic is not installed");
        return;
      }
      onLoginSuccess(data.doctor, data.token);
    } catch (error) {
      console.error("Demo login error:", error);
      Alert.alert("Error", "Could not connect to server. Please try again.");
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.accentTop, { backgroundColor: theme.backgroundAccentStrong }]} />
      <View style={[styles.accentBottom, { backgroundColor: theme.backgroundAccentSoft }]} />

      <View pointerEvents="none" style={styles.collageBackdrop}>
        {tileOrder.map((imageIndex, tileIndex) => (
          <View key={`tile-${tileIndex}`} style={styles.collageTile}>
            <Image
              source={
                failedImages[imageIndex]
                  ? require("../../assets/images/icon.png")
                  : { uri: collageImageUrls[imageIndex] }
              }
              onError={() => {
                setFailedImages((current) => ({ ...current, [imageIndex]: true }));
              }}
              style={styles.collageImage}
              resizeMode="cover"
            />
          </View>
        ))}
      </View>
      <View style={styles.collageOverlay} />

      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top + Spacing["4xl"],
            paddingBottom: insets.bottom + Spacing["2xl"],
          },
        ]}
      >
        <View style={[styles.formContainer, isWideScreen && styles.formContainerRight]}>
          {Platform.OS === "ios" ? (
            <BlurView intensity={75} tint={"dark"} style={[styles.form, styles.glassCard, { width: formWidth, borderColor: theme.glassBorder }]}> 
              <View style={styles.header}>
                <View style={[styles.logoContainer, { backgroundColor: theme.primaryLight }]}>
                  <Image
                    source={require("../../assets/images/icon.png")}
                    style={styles.logo}
                    resizeMode="contain"
                  />
                </View>
                <ThemedText type="h2" style={styles.title}>ThePetOps</ThemedText>
                <ThemedText type="body" style={{ color: theme.textSecondary, textAlign: "center" }}>
                  Smart care workflows built for every paw and patient.
                </ThemedText>
              </View>

              <View style={styles.brandBadgeRow}>
                <View style={[styles.brandBadge, { backgroundColor: theme.primaryLight, borderColor: theme.primary }]}> 
                  <ThemedText type="caption" style={{ color: theme.primary }}>
                    Modern Clinic Companion
                  </ThemedText>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Username
                </ThemedText>
                <ThemedTextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.inputBackground,
                      borderColor: theme.inputBorder,
                      color: theme.text,
                    },
                  ]}
                  placeholder="Enter your username"
                  placeholderTextColor={theme.textSecondary}
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  autoCorrect={false}
                  testID="input-username"
                />
              </View>

              <View style={styles.inputGroup}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Password
                </ThemedText>
                <View style={styles.passwordContainer}>
                  <ThemedTextInput
                    style={[
                      styles.input,
                      styles.passwordInput,
                      {
                        backgroundColor: theme.inputBackground,
                        borderColor: theme.inputBorder,
                        color: theme.text,
                      },
                    ]}
                    placeholder="Enter your password"
                    placeholderTextColor={theme.textSecondary}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    testID="input-password"
                  />
                  <Pressable
                    style={styles.showPasswordButton}
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <ThemedText type="small" style={{ color: theme.primary }}>
                      {showPassword ? "Hide" : "Show"}
                    </ThemedText>
                  </Pressable>
                </View>
              </View>

              <Pressable
                style={[
                  styles.loginButton,
                  { backgroundColor: theme.primary },
                  isLoading && { opacity: 0.7 },
                ]}
                onPress={handleLogin}
                disabled={isLoading}
                testID="button-login"
              >
                <ThemedText type="button" style={{ color: theme.buttonText }}>
                  {isLoading ? "Signing in..." : "Sign In"}
                </ThemedText>
              </Pressable>

              <Pressable
                style={[
                  styles.demoButton,
                  { borderColor: theme.primary },
                  isDemoLoading && { opacity: 0.7 },
                ]}
                onPress={handleDemoLogin}
                disabled={isDemoLoading}
                testID="button-demo"
              >
                <ThemedText type="button" style={{ color: theme.primary }}>
                  {isDemoLoading ? "Opening demo..." : "Try the demo — no password"}
                </ThemedText>
              </Pressable>
              <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center", marginTop: Spacing.sm }}>
                DEMO DATA — fictional animals & owners
              </ThemedText>
            </BlurView>
          ) : (
            <View
              style={[
                styles.form,
                styles.glassCard,
                {
                  width: formWidth,
                  backgroundColor: theme.glassBackground,
                  borderColor: theme.glassBorder,
                },
              ]}
            >
              <View style={styles.header}>
                <View style={[styles.logoContainer, { backgroundColor: theme.primaryLight }]}>
                  <Image
                    source={require("../../assets/images/icon.png")}
                    style={styles.logo}
                    resizeMode="contain"
                  />
                </View>
                <ThemedText type="h2" style={styles.title}>ThePetOps</ThemedText>
                <ThemedText type="body" style={{ color: theme.textSecondary, textAlign: "center" }}>
                  Smart care workflows built for every paw and patient.
                </ThemedText>
              </View>

              <View style={styles.brandBadgeRow}>
                <View style={[styles.brandBadge, { backgroundColor: theme.primaryLight, borderColor: theme.primary }]}> 
                  <ThemedText type="caption" style={{ color: theme.primary }}>
                    Modern Clinic Companion
                  </ThemedText>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Username
                </ThemedText>
                <ThemedTextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.inputBackground,
                      borderColor: theme.inputBorder,
                      color: theme.text,
                    },
                  ]}
                  placeholder="Enter your username"
                  placeholderTextColor={theme.textSecondary}
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  autoCorrect={false}
                  testID="input-username"
                />
              </View>

              <View style={styles.inputGroup}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Password
                </ThemedText>
                <View style={styles.passwordContainer}>
                  <ThemedTextInput
                    style={[
                      styles.input,
                      styles.passwordInput,
                      {
                        backgroundColor: theme.inputBackground,
                        borderColor: theme.inputBorder,
                        color: theme.text,
                      },
                    ]}
                    placeholder="Enter your password"
                    placeholderTextColor={theme.textSecondary}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    testID="input-password"
                  />
                  <Pressable
                    style={styles.showPasswordButton}
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <ThemedText type="small" style={{ color: theme.primary }}>
                      {showPassword ? "Hide" : "Show"}
                    </ThemedText>
                  </Pressable>
                </View>
              </View>

              <Pressable
                style={[
                  styles.loginButton,
                  { backgroundColor: theme.primary },
                  isLoading && { opacity: 0.7 },
                ]}
                onPress={handleLogin}
                disabled={isLoading}
                testID="button-login"
              >
                <ThemedText type="button" style={{ color: theme.buttonText }}>
                  {isLoading ? "Signing in..." : "Sign In"}
                </ThemedText>
              </Pressable>

              <Pressable
                style={[
                  styles.demoButton,
                  { borderColor: theme.primary },
                  isDemoLoading && { opacity: 0.7 },
                ]}
                onPress={handleDemoLogin}
                disabled={isDemoLoading}
                testID="button-demo"
              >
                <ThemedText type="button" style={{ color: theme.primary }}>
                  {isDemoLoading ? "Opening demo..." : "Try the demo — no password"}
                </ThemedText>
              </Pressable>
              <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center", marginTop: Spacing.sm }}>
                DEMO DATA — fictional animals & owners
              </ThemedText>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center" }}>
            Built for modern, compassionate veterinary teams.
          </ThemedText>
          {appVersion ? (
            <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center" }} testID="text-app-version">
              {appVersion}
            </ThemedText>
          ) : null}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  collageBackdrop: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: "row",
    flexWrap: "wrap",
  },
  collageTile: {
    width: "20%",
    height: "25%",
    padding: 2,
  },
  collageImage: {
    width: "100%",
    height: "100%",
    borderRadius: BorderRadius.sm,
    opacity: 0.65,
  },
  collageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(4, 10, 25, 0.58)",
  },
  accentTop: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: BorderRadius.full,
    top: -100,
    right: -70,
    opacity: 0.35,
  },
  accentBottom: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: BorderRadius.full,
    bottom: -130,
    left: -90,
    opacity: 0.2,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    justifyContent: "space-between",
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xl,
  },
  logo: {
    width: 70,
    height: 70,
  },
  title: {
    marginBottom: Spacing.md,
  },
  form: {
    justifyContent: "center",
    paddingVertical: Spacing["2xl"],
    paddingHorizontal: Spacing.xl,
  },
  glassCard: {
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
  },
  formContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  formContainerRight: {
    alignItems: "flex-end",
  },
  brandBadgeRow: {
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  brandBadge: {
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  input: {
    height: 52,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    fontSize: 16,
  },
  passwordContainer: {
    position: "relative",
  },
  passwordInput: {
    paddingRight: 70,
  },
  showPasswordButton: {
    position: "absolute",
    right: Spacing.lg,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },
  loginButton: {
    height: 52,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.lg,
  },
  demoButton: {
    height: 52,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.md,
    borderWidth: 1,
    backgroundColor: "transparent",
  },
  footer: {
    paddingBottom: Spacing.lg,
    marginTop: Spacing.xl,
  },
});
