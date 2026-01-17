import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import PatientsScreen from "@/screens/PatientsScreen";
import PetDetailScreen from "@/screens/PetDetailScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type PatientsStackParamList = {
  PatientsList: undefined;
  PetDetail: { petId: string };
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
