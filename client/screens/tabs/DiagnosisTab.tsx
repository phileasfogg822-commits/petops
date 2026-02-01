import React from "react";
import { View } from "react-native";
import { ThemedText } from "@/components/ThemedText";

const DiagnosisTab = () => {
  return (
    <View>
      <ThemedText type="subtitle">Diagnosis</ThemedText>
      <ThemedText type="caption">
        Diagnosis history and inputs will go here.
      </ThemedText>
    </View>
  );
};

export default DiagnosisTab;
