import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import PatientsScreen from "@/screens/PatientsScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type PatientsStackParamList = {
  PatientsList: undefined;
};

const Stack = createNativeStackNavigator<PatientsStackParamList>();

export default function PatientsStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="PatientsList"
        component={PatientsScreen}
        options={{
          headerTitle: "Patients",
        }}
      />
    </Stack.Navigator>
  );
}
