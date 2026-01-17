import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ConversationsScreen from "@/screens/ConversationsScreen";
import ConversationDetailScreen from "@/screens/ConversationDetailScreen";
import ChatScreen from "@/screens/ChatScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import type { Conversation } from "@/types";

export type ChatStackParamList = {
  Conversations: undefined;
  ConversationDetail: { conversation: Conversation };
  AIChat: undefined;
};

const Stack = createNativeStackNavigator<ChatStackParamList>();

export default function ChatStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Conversations"
        component={ConversationsScreen}
        options={{
          headerTitle: "Chats",
        }}
      />
      <Stack.Screen
        name="ConversationDetail"
        component={ConversationDetailScreen}
        options={{
          headerTitle: "Conversation",
        }}
      />
      <Stack.Screen
        name="AIChat"
        component={ChatScreen}
        options={{
          headerTitle: "AI Assistant",
        }}
      />
    </Stack.Navigator>
  );
}
