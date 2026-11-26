import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import MainTabNavigator from "@/navigation/MainTabNavigator";
import AdminStackNavigator from "@/navigation/AdminStackNavigator";
import PetDetailScreen from "@/screens/PetDetailScreen";
import AddPetScreen from "@/screens/AddPetScreen";
import AddAppointmentScreen from "@/screens/AddAppointmentScreen";
import ReportsScreen from "@/screens/ReportsScreen";
import InventoryScreen from "@/screens/InventoryScreen";
import EstimateBillScreen from "@/screens/EstimateBillScreen";
import WalkinInvoiceScreen from "@/screens/WalkinInvoiceScreen";
import RemindersScreen from "@/screens/RemindersScreen";
import ArchivedItemsScreen from "@/screens/ArchivedItemsScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type RootStackParamList = {
  Main: undefined;
  Admin: undefined;
  PetDetail: { petId: string };
  AddPet: undefined;
  AddAppointment: { date?: string };
  Reports: undefined;
  Inventory: { scannedBarcode?: string } | undefined;
  EstimateBill: { isEstimate?: boolean; scanCode?: string } | undefined;
  WalkinInvoice: { scanCode?: string } | undefined;
  Reminders: undefined;
  ArchivedItems: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Admin"
        component={AdminStackNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PetDetail"
        component={PetDetailScreen}
        options={{
          headerTitle: "Patient Details",
        }}
      />
      <Stack.Screen
        name="AddPet"
        component={AddPetScreen}
        options={{
          headerTitle: "Add Patient",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="AddAppointment"
        component={AddAppointmentScreen}
        options={{
          headerTitle: "New Appointment",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="Reports"
        component={ReportsScreen}
        options={{
          headerTitle: "Reports & Analytics",
        }}
      />
      <Stack.Screen
        name="Inventory"
        component={InventoryScreen}
        options={{
          headerTitle: "Inventory",
        }}
      />
      <Stack.Screen
        name="EstimateBill"
        component={EstimateBillScreen}
        options={{
          headerTitle: "New Estimate",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="WalkinInvoice"
        component={WalkinInvoiceScreen}
        options={{
          headerTitle: "New Invoice",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="Reminders"
        component={RemindersScreen}
        options={{
          headerTitle: "Reminders",
        }}
      />
      <Stack.Screen
        name="ArchivedItems"
        component={ArchivedItemsScreen}
        options={{
          headerTitle: "Archived Items",
        }}
      />
    </Stack.Navigator>
  );
}
