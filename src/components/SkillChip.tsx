import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../theme";

export function SkillChip({ label }: { label: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.pill,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
  },
  text: {
    color: theme.colors.primaryDark,
    fontSize: theme.text.caption,
    fontWeight: "700",
  },
});
