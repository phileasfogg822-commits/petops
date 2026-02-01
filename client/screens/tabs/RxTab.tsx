import React from "react";
import { View } from "react-native";
import { ThemedText } from "@/components/ThemedText";

const RxTab = () => {
  return (
    <View>
      <ThemedText type="subtitle">Rx</ThemedText>
      <ThemedText type="caption">
        Rx history and inputs will go here.
      </ThemedText>
    </View>
  );
};

export default RxTab;
