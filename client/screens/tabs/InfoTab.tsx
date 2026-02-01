import React from "react";
import { View } from "react-native";
import { ThemedText } from "@/components/ThemedText";

const InfoTab = () => {
  return (
    <View>
      <ThemedText type="subtitle">Info</ThemedText>
      <ThemedText type="caption">
        Info history and inputs will go here.
      </ThemedText>
    </View>
  );
};

export default InfoTab;
