import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { theme } from "../theme";

export function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected ? styles.selected : null,
        pressed ? styles.pressed : null,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[styles.text, selected ? styles.selectedText : null]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 36,
    alignSelf: "flex-start",
    justifyContent: "center",
    backgroundColor: theme.colors.surfaceElevated,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    paddingHorizontal: 14,
  },
  selected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  pressed: { opacity: 0.75 },
  text: {
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 16,
    fontWeight: "700",
  },
  selectedText: { color: "#FFFFFF" },
});
