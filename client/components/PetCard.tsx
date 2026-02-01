import React from 'react';
import { View, StyleSheet, Pressable, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import type { Pet } from '@/types';

interface PetCardProps {
  pet: Pet;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PetCard({ pet, onPress }: PetCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const getSpeciesImage = () => {
    if (pet.species === 'dog') {
      return require('../../assets/images/pet-dog.png');
    }
    return require('../../assets/images/pet-cat.png');
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.card, { backgroundColor: theme.backgroundDefault }, animatedStyle]}
    >
      {/* ✅ FIXED AVATAR */}
      <Image
        source={pet.photoUrl ? { uri: pet.photoUrl } : getSpeciesImage()}
        style={styles.avatar}
      />

      <View style={styles.content}>
        <View style={styles.header}>
          <ThemedText type="body" style={styles.name}>
            {pet.name}
          </ThemedText>
          <View style={[styles.badge, { backgroundColor: theme.primaryLight }]}>
            <ThemedText type="small" style={{ color: theme.primary, fontSize: 11 }}>
              {pet.number}
            </ThemedText>
          </View>
        </View>

        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {pet.species.charAt(0).toUpperCase() + pet.species.slice(1)} - {pet.breed}
        </ThemedText>

        <View style={styles.footer}>
          <Feather name="user" size={12} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
            {pet.owner}
          </ThemedText>
        </View>

        {pet.medicalAlerts && pet.medicalAlerts.length > 0 && (
          <View style={[styles.alertBadge, { backgroundColor: theme.dangerLight }]}>
            <Feather name="alert-circle" size={12} color={theme.danger} />
            <ThemedText
              type="small"
              style={{ color: theme.danger, marginLeft: 4, fontSize: 11 }}
            >
              Medical Alert
            </ThemedText>
          </View>
        )}
      </View>

      <Feather name="chevron-right" size={20} color={theme.textSecondary} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.md,
    marginRight: Spacing.lg,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  name: {
    fontWeight: '600',
    marginRight: Spacing.sm,
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  alertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.xs,
    marginTop: Spacing.sm,
    alignSelf: 'flex-start',
  },
});
