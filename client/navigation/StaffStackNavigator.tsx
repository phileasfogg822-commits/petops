import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import StaffScreen from "@/screens/StaffScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type StaffStackParamList = {
  StaffView: undefined;
};

const Stack = createNativeStackNavigator<StaffStackParamList>();

export default function StaffStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="StaffView"
        component={StaffScreen}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}
