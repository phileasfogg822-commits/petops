import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ContactsScreen from "@/screens/ContactsScreen";
import PetDetailScreen from "@/screens/PetDetailScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type ContactsStackParamList = {
  ContactsView: undefined;
  PetDetail: { petId: string };
};

const Stack = createNativeStackNavigator<ContactsStackParamList>();

export default function ContactsStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="ContactsView"
        component={ContactsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="PetDetail"
        component={PetDetailScreen}
        options={{
          headerTitle: "Patient Details",
        }}
      />
    </Stack.Navigator>
  );
}
