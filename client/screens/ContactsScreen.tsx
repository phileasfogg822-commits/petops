import React, { useMemo, useState, useCallback } from 'react';
import { View, ScrollView, Pressable, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';

import { SearchInput } from '@/components/SearchInput';
import { ThemedText } from '@/components/ThemedText';
import { PetCard } from '@/components/PetCard';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { storage } from '@/lib/storage';
import { useTab } from '@/contexts/TabContext';
import type { Pet } from '@/types';

type OwnerContact = {
  key: string;
  ownerName: string;
  ownerPhone?: string;
  ownerEmail?: string;
  pets: Pet[];
};

const normalize = (value?: string) => (value || '').trim().toLowerCase();

export default function ContactsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { openTab } = useTab();

  const [pets, setPets] = useState<Pet[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOwnerKey, setSelectedOwnerKey] = useState<string | null>(null);

  const loadPets = async () => {
    const rows = await storage.getPets();
    setPets(Array.isArray(rows) ? rows : []);
  };

  useFocusEffect(
    useCallback(() => {
      loadPets();
    }, [])
  );

  const contacts = useMemo<OwnerContact[]>(() => {
    const map = new Map<string, OwnerContact>();

    for (const pet of pets) {
      const ownerName = (pet.owner || '').trim();
      if (!ownerName) continue;
      const ownerKey = normalize(ownerName);
      const existing = map.get(ownerKey);
      if (!existing) {
        map.set(ownerKey, {
          key: ownerKey,
          ownerName,
          ownerPhone: pet.ownerPhone,
          ownerEmail: pet.ownerEmail,
          pets: [pet],
        });
      } else {
        existing.pets.push(pet);
        if (!existing.ownerPhone && pet.ownerPhone) existing.ownerPhone = pet.ownerPhone;
        if (!existing.ownerEmail && pet.ownerEmail) existing.ownerEmail = pet.ownerEmail;
      }
    }

    return Array.from(map.values()).sort((a, b) => a.ownerName.localeCompare(b.ownerName));
  }, [pets]);

  const filteredContacts = useMemo(() => {
    const query = normalize(searchQuery);
    if (!query) return contacts;
    return contacts.filter((contact) => {
      const petNames = contact.pets.map((pet) => normalize(pet.name)).join(' ');
      return (
        normalize(contact.ownerName).includes(query) ||
        normalize(contact.ownerPhone).includes(query) ||
        normalize(contact.ownerEmail).includes(query) ||
        petNames.includes(query)
      );
    });
  }, [contacts, searchQuery]);

  const selectedContact = useMemo(() => {
    if (!filteredContacts.length) return null;
    if (!selectedOwnerKey) return filteredContacts[0];
    return filteredContacts.find((contact) => contact.key === selectedOwnerKey) || filteredContacts[0];
  }, [filteredContacts, selectedOwnerKey]);

  const openPet = (pet: Pet) => {
    openTab({
      type: 'pet',
      title: pet.name,
      data: pet,
    });
  };

  const openPhone = async (phone?: string) => {
    if (!phone) return;
    const url = `tel:${phone}`;
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) await Linking.openURL(url);
  };

  const openEmail = async (email?: string) => {
    if (!email) return;
    const url = `mailto:${email}`;
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) await Linking.openURL(url);
  };

  // Follow-up via WhatsApp (desktop): opens WhatsApp in the system browser —
  // the user sends the message themselves from there. Nothing is sent by the app.
  const openWhatsApp = async (phone?: string, petName?: string) => {
    if (!phone) return;
    const digits = phone.replace(/[^0-9]/g, "");
    if (!digits) return;
    const message = petName
      ? `Hello, this is a follow-up from the clinic regarding ${petName}.`
      : "Hello, this is a follow-up from the clinic.";
    const url = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) await Linking.openURL(url);
  };

  // Follow-up via email (desktop): opens the user's mail app/browser with a
  // pre-filled message — the user sends it themselves.
  const openFollowUpEmail = async (email?: string, petName?: string) => {
    if (!email) return;
    const subject = petName ? `Follow-up regarding ${petName}` : "Follow-up from the clinic";
    const body = petName
      ? `Hello,\n\nThis is a follow-up from the clinic regarding ${petName}.\n\nThank you.`
      : "Hello,\n\nThis is a follow-up from the clinic.\n\nThank you.";
    const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) await Linking.openURL(url);
  };

  const selectedPets = selectedContact?.pets || [];

  return (
    <View style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
          paddingHorizontal: Spacing.lg,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
      >
        <SearchInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search owner, phone, email, or pet name..."
        />

        <View style={{ flexDirection: 'row', marginTop: Spacing.lg, gap: Spacing.lg }}>
          <View style={{ flex: 4 }}>
            <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>
              Contacts ({filteredContacts.length})
            </ThemedText>

            {filteredContacts.length === 0 ? (
              <View
                style={{
                  borderRadius: BorderRadius.md,
                  backgroundColor: theme.backgroundSecondary,
                  padding: Spacing.lg,
                  alignItems: 'center',
                }}
              >
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  No contacts found.
                </ThemedText>
              </View>
            ) : (
              filteredContacts.map((contact) => {
                const active = selectedContact?.key === contact.key;
                return (
                  <Pressable
                    key={contact.key}
                    onPress={() => setSelectedOwnerKey(contact.key)}
                    style={{
                      borderRadius: BorderRadius.md,
                      borderWidth: 1,
                      borderColor: active ? theme.primary : theme.border,
                      backgroundColor: active ? theme.primaryLight : theme.backgroundDefault,
                      padding: Spacing.md,
                      marginBottom: Spacing.sm,
                    }}
                  >
                    <ThemedText type="body" style={{ fontWeight: '600' }}>
                      {contact.ownerName}
                    </ThemedText>
                    <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 2 }}>
                      {contact.pets.length} {contact.pets.length === 1 ? 'pet' : 'pets'}
                    </ThemedText>
                    <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 2 }}>
                      {contact.ownerPhone || 'No phone'}
                    </ThemedText>
                    <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 2 }}>
                      {contact.ownerEmail || 'No email'}
                    </ThemedText>
                  </Pressable>
                );
              })
            )}
          </View>

          <View style={{ flex: 6 }}>
            <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>
              {selectedContact ? `${selectedContact.ownerName}'s Pets` : 'Pets'}
            </ThemedText>

            {selectedContact ? (
              <View
                style={{
                  borderRadius: BorderRadius.md,
                  borderWidth: 1,
                  borderColor: theme.border,
                  backgroundColor: theme.backgroundDefault,
                  padding: Spacing.md,
                  marginBottom: Spacing.md,
                }}
              >
                <View style={{ flexDirection: 'row', gap: Spacing.md, flexWrap: 'wrap' }}>
                  <Pressable
                    onPress={() => void openPhone(selectedContact.ownerPhone)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingHorizontal: Spacing.sm,
                      paddingVertical: Spacing.xs,
                      borderRadius: BorderRadius.sm,
                      backgroundColor: theme.backgroundSecondary,
                    }}
                  >
                    <Feather name="phone" size={14} color={theme.primary} style={{ marginRight: 6 }} />
                    <ThemedText type="small">{selectedContact.ownerPhone || 'No phone'}</ThemedText>
                  </Pressable>

                  <Pressable
                    onPress={() => void openEmail(selectedContact.ownerEmail)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingHorizontal: Spacing.sm,
                      paddingVertical: Spacing.xs,
                      borderRadius: BorderRadius.sm,
                      backgroundColor: theme.backgroundSecondary,
                    }}
                  >
                    <Feather name="mail" size={14} color={theme.primary} style={{ marginRight: 6 }} />
                    <ThemedText type="small">{selectedContact.ownerEmail || 'No email'}</ThemedText>
                  </Pressable>

                  <Pressable
                    onPress={() => void openWhatsApp(selectedContact.ownerPhone, selectedPets[0]?.name)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingHorizontal: Spacing.sm,
                      paddingVertical: Spacing.xs,
                      borderRadius: BorderRadius.sm,
                      backgroundColor: theme.backgroundSecondary,
                    }}
                  >
                    <Feather name="message-circle" size={14} color={theme.primary} style={{ marginRight: 6 }} />
                    <ThemedText type="small">WhatsApp follow-up</ThemedText>
                  </Pressable>

                  <Pressable
                    onPress={() => void openFollowUpEmail(selectedContact.ownerEmail, selectedPets[0]?.name)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingHorizontal: Spacing.sm,
                      paddingVertical: Spacing.xs,
                      borderRadius: BorderRadius.sm,
                      backgroundColor: theme.backgroundSecondary,
                    }}
                  >
                    <Feather name="send" size={14} color={theme.primary} style={{ marginRight: 6 }} />
                    <ThemedText type="small">Email follow-up</ThemedText>
                  </Pressable>
                </View>
              </View>
            ) : null}

            {selectedPets.length === 0 ? (
              <View
                style={{
                  borderRadius: BorderRadius.md,
                  backgroundColor: theme.backgroundSecondary,
                  padding: Spacing.lg,
                  alignItems: 'center',
                }}
              >
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Select a contact to view registered pets.
                </ThemedText>
              </View>
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
                {selectedPets.map((pet) => (
                  <View key={pet.id} style={{ width: '48%' }}>
                    <PetCard pet={pet} onPress={() => openPet(pet)} />
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
