import React from "react";
import { View } from "react-native";
import { ThemedText } from "@/components/ThemedText";

const ProceduresTab= () => {
  return (
    <View>
      <ThemedText type="subtitle">Procedures</ThemedText>
      <ThemedText type="caption">
        Procedures history and inputs will go here.
      </ThemedText>
    </View>
  );
};

export default ProceduresTab;
