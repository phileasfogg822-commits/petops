import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import CalendarScreen from "@/screens/CalendarScreen";
import PetDetailScreen from "@/screens/PetDetailScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type CalendarStackParamList = {
  CalendarView: undefined;
  PetDetail: { petId: string };
};

const Stack = createNativeStackNavigator<CalendarStackParamList>();

export default function CalendarStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="CalendarView"
        component={CalendarScreen}
        options={{
          headerTitle: "Calendar",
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
