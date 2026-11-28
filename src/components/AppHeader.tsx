import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Avatar } from "./Avatar";
import { theme } from "../theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function AppHeader({
  userName,
  onProfile,
}: {
  userName?: string;
  onProfile: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.header,
        { paddingTop: insets.top, minHeight: 56 + insets.top },
      ]}
    >
      <View style={styles.brand}>
        <Image
          source={require("../../assets/logo.png")}
          style={styles.brandMark}
          accessibilityLabel="Logo Bricola"
        />
        <Text style={styles.logo}>Bricola</Text>
      </View>
      <View style={styles.actions}>
        <Pressable style={styles.iconButton} accessibilityLabel="Rechercher">
          <Ionicons name="search-outline" size={21} color={theme.colors.text} />
        </Pressable>
        <Pressable style={styles.iconButton} accessibilityLabel="Notifications">
          <Ionicons
            name="notifications-outline"
            size={21}
            color={theme.colors.text}
          />
        </Pressable>
        <Pressable onPress={onProfile} accessibilityLabel="Ouvrir le profil">
          <Avatar name={userName || "Utilisateur"} size={36} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 8 },
  brandMark: { width: 28, height: 28, borderRadius: 8 },
  logo: {
    color: theme.colors.text,
    fontSize: 21,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.surfaceElevated,
  },
});
