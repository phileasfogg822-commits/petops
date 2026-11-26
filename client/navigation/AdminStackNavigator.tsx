import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AdminLoginScreen from "@/screens/admin/AdminLoginScreen";
import AdminDashboardScreen from "@/screens/admin/AdminDashboardScreen";
import AdminClinicsScreen from "@/screens/admin/AdminClinicsScreen";
import AdminActivityLogsScreen from "@/screens/admin/AdminActivityLogsScreen";
import AdminPatientsScreen from "@/screens/admin/AdminPatientsScreen";

export type AdminStackParamList = {
  AdminLogin: undefined;
  AdminDashboard: undefined;
  AdminClinics: undefined;
  AdminActivity: undefined;
  AdminPatients: undefined;
};

const Stack = createNativeStackNavigator<AdminStackParamList>();

export default function AdminStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="AdminLogin"
        component={AdminLoginScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="AdminClinics"
        component={AdminClinicsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="AdminActivity"
        component={AdminActivityLogsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="AdminPatients"
        component={AdminPatientsScreen}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}
