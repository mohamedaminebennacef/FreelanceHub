import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../theme";

// Cet avatar génère une couleur stable à partir du nom, sans photo externe.
export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const colors = theme.avatarPalette;
  const index =
    name.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0) %
    colors.length;
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors[index],
        },
      ]}
    >
      <Text style={[styles.initials, { fontSize: Math.max(12, size * 0.36) }]}>
        {initials}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: "center", justifyContent: "center" },
  initials: { color: theme.colors.surface, fontWeight: "800" },
});
