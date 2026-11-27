import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ProfileScreen from "@/screens/ProfileScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import UsersRolesScreen from "@/screens/UsersRolesScreen";
import ImportExportScreen from "@/screens/ImportExportScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type ProfileStackParamList = {
  Settings: undefined;
  ProfileDetails: undefined;
  UsersRoles: undefined;
  ImportExport: undefined;
};

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export default function ProfileStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator initialRouteName="Settings" screenOptions={screenOptions}>
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ProfileDetails"
        component={ProfileScreen}
        options={{
          headerTitle: "Profile",
        }}
      />
      <Stack.Screen
        name="UsersRoles"
        component={UsersRolesScreen}
        options={{
          headerTitle: "Users & Roles",
        }}
      />
      <Stack.Screen
        name="ImportExport"
        component={ImportExportScreen}
        options={{
          headerTitle: "Import & Export",
        }}
      />
    </Stack.Navigator>
  );
}
