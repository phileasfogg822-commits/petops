import React from 'react';
import { View, StyleSheet, Pressable, Image } from 'react-native';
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
      <View style={styles.photoContainer}>
        <Image
          source={pet.photoUrl ? { uri: pet.photoUrl } : getSpeciesImage()}
          style={styles.photo}
        />
        <View style={styles.overlay}>
          <ThemedText type="body" style={styles.overlayName} numberOfLines={1}>
            {pet.name}
          </ThemedText>
          <ThemedText type="small" style={styles.overlayMeta} numberOfLines={1}>
            {pet.owner || "Owner"}
          </ThemedText>
          <ThemedText type="small" style={styles.overlayMeta} numberOfLines={1}>
            {(pet.species || "Species") + " • " + (pet.breed || "Breed")}
          </ThemedText>
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    flex: 1,
  },
  photoContainer: {
    width: '100%',
    aspectRatio: 1,
  },
  photo: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: Spacing.sm,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
  },
  overlayName: {
    fontWeight: '600',
    fontSize: 13,
    color: '#FFFFFF',
    marginBottom: 2,
  },
  overlayMeta: {
    color: '#E2E8F0',
    fontSize: 11,
  },
});
