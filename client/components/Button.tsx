import React, { ReactNode } from "react";
import { StyleSheet, Pressable, ViewStyle, StyleProp, TextStyle, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { ButtonStandard } from "@/constants/theme";

interface ButtonProps {
  onPress?: () => void;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
  energyThreshold: 0.001,
};

const AnimatedView = Animated.createAnimatedComponent(View);

export function Button({
  onPress,
  children,
  style,
  textStyle,
  disabled = false,
  variant = 'primary',
}: ButtonProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!disabled) {
      scale.value = withSpring(0.98, springConfig);
    }
  };

  const handlePressOut = () => {
    if (!disabled) {
      scale.value = withSpring(1, springConfig);
    }
  };

  // Determine button background color based on variant
  const getBackgroundColor = () => {
    switch (variant) {
      case 'secondary':
        return theme.glassBackground;
      case 'danger':
        return theme.danger;
      case 'primary':
      default:
        return theme.primary;
    }
  };

  // Determine text color based on variant
  const getTextColor = () => {
    switch (variant) {
      case 'secondary':
        return theme.text;
      case 'danger':
      case 'primary':
      default:
        return theme.buttonText;
    }
  };

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: getBackgroundColor(),
          borderColor:
            variant === 'primary'
              ? theme.primary
              : variant === 'danger'
                ? theme.danger
                : theme.border,
          borderWidth: 1,
          opacity: disabled ? 0.55 : pressed ? 0.9 : 1,
          shadowColor: variant === 'danger' ? theme.danger : theme.primary,
          shadowOpacity: pressed ? 0.12 : 0.2,
          shadowRadius: pressed ? 6 : 10,
          shadowOffset: { width: 0, height: pressed ? 2 : 5 },
          elevation: pressed ? 2 : 4,
        },
        style,
      ]}
    >
      <AnimatedView
        style={[
          animatedStyle,
          { flex: 1, justifyContent: 'center', alignItems: 'center' }
        ]}
      >
        <ThemedText
          type="body"
          style={[styles.buttonText, { color: getTextColor() }, textStyle]}
        >
          {children}
        </ThemedText>
      </AnimatedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: ButtonStandard.height,
    minWidth: ButtonStandard.minWidth,
    borderRadius: ButtonStandard.borderRadius,
    paddingHorizontal: ButtonStandard.paddingHorizontal,
    paddingVertical: ButtonStandard.paddingVertical,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    fontWeight: ButtonStandard.fontWeight,
    fontSize: ButtonStandard.fontSize,
    lineHeight: ButtonStandard.lineHeight,
  },
});
