import React, { useState, useEffect, useRef } from "react";
import { View, FlatList, TextInput, Pressable, StyleSheet, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ChatBubble } from "@/components/ChatBubble";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage } from "@/lib/storage";
import type { ChatMessage } from "@/types";

const AI_RESPONSES = [
  "I'd be happy to help you with that! Based on the symptoms you described, I recommend scheduling a checkup for a more thorough examination.",
  "That's a great question! For vaccination schedules, puppies typically need their first shots at 6-8 weeks, with boosters every 3-4 weeks until they're about 16 weeks old.",
  "I understand your concern. Dental health is very important for pets. Regular dental cleanings can prevent many serious health issues.",
  "For this condition, I would recommend monitoring closely and bringing the pet in if symptoms persist for more than 24-48 hours.",
  "Nutrition plays a crucial role in pet health. I can provide specific dietary recommendations based on the pet's age, breed, and any existing health conditions.",
];

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const flatListRef = useRef<FlatList>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    const storedMessages = await storage.getChatMessages();
    setMessages(storedMessages);
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: inputText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    await storage.setChatMessages(newMessages);
    setInputText("");

    setIsTyping(true);

    setTimeout(async () => {
      const aiResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)],
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      const updatedMessages = [...newMessages, aiResponse];
      setMessages(updatedMessages);
      await storage.setChatMessages(updatedMessages);
      setIsTyping(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 1500);
  };

  const clearChat = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await storage.clearChatMessages();
    setMessages([]);
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => (
    <ChatBubble message={item} />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIconContainer, { backgroundColor: theme.primaryLight }]}>
        <Feather name="message-circle" size={48} color={theme.primary} />
      </View>
      <ThemedText type="h4" style={styles.emptyTitle}>
        AI Assistant
      </ThemedText>
      <ThemedText type="body" style={[styles.emptyDescription, { color: theme.textSecondary }]}>
        Ask me anything about pet health, diagnoses, treatments, or appointment scheduling.
      </ThemedText>
      <View style={styles.suggestionsContainer}>
        {["What vaccines does a puppy need?", "Common symptoms of feline diabetes", "Dental care tips for dogs"].map(
          (suggestion, index) => (
            <Pressable
              key={index}
              style={[styles.suggestionChip, { backgroundColor: theme.backgroundDefault }]}
              onPress={() => setInputText(suggestion)}
            >
              <ThemedText type="small">{suggestion}</ThemedText>
            </Pressable>
          )
        )}
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
      <FlatList
        ref={flatListRef}
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: Spacing.xl,
          paddingHorizontal: Spacing.lg,
          flexGrow: 1,
        }}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={renderEmptyState}
        onContentSizeChange={() => {
          if (messages.length > 0) {
            flatListRef.current?.scrollToEnd({ animated: true });
          }
        }}
        showsVerticalScrollIndicator={false}
      />
      {isTyping ? (
        <View style={[styles.typingIndicator, { backgroundColor: theme.backgroundDefault }]}>
          <View style={[styles.typingDot, { backgroundColor: theme.textSecondary }]} />
          <View style={[styles.typingDot, { backgroundColor: theme.textSecondary, animationDelay: "0.2s" }]} />
          <View style={[styles.typingDot, { backgroundColor: theme.textSecondary, animationDelay: "0.4s" }]} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: Spacing.sm }}>
            AI is typing...
          </ThemedText>
        </View>
      ) : null}
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: theme.backgroundRoot,
            paddingBottom: tabBarHeight + Spacing.md,
            borderTopColor: theme.border,
          },
        ]}
      >
        <View style={[styles.inputWrapper, { backgroundColor: theme.backgroundDefault }]}>
          <TextInput
            style={[styles.input, { color: theme.text }]}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask the AI assistant..."
            placeholderTextColor={theme.textSecondary}
            multiline
            maxLength={500}
          />
          <Pressable
            style={[
              styles.sendButton,
              { backgroundColor: inputText.trim() ? theme.primary : theme.backgroundSecondary },
            ]}
            onPress={sendMessage}
            disabled={!inputText.trim()}
          >
            <Feather name="send" size={18} color={inputText.trim() ? "#FFFFFF" : theme.textSecondary} />
          </Pressable>
        </View>
        {messages.length > 0 ? (
          <Pressable style={styles.clearButton} onPress={clearChat}>
            <ThemedText type="small" style={{ color: theme.danger }}>
              Clear Chat
            </ThemedText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing["2xl"],
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing["2xl"],
  },
  emptyTitle: {
    marginBottom: Spacing.sm,
    textAlign: "center",
  },
  emptyDescription: {
    textAlign: "center",
    marginBottom: Spacing["2xl"],
  },
  suggestionsContainer: {
    width: "100%",
  },
  suggestionChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
  },
  typingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.lg,
    alignSelf: "flex-start",
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
    opacity: 0.6,
  },
  inputContainer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingVertical: Platform.OS === "ios" ? Spacing.sm : 0,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: Spacing.sm,
  },
  clearButton: {
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
});
