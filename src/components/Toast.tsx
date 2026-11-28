import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../theme";

export function Toast({
  message,
  type = "success",
  onHide,
}: {
  message: string;
  type?: "success" | "error";
  onHide: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onHide, 2200);
    return () => clearTimeout(timer);
  }, [onHide]);

  const success = type === "success";
  return (
    <View style={[styles.toast, success ? styles.success : styles.error]}>
      <Ionicons
        name={success ? "checkmark-circle" : "alert-circle"}
        size={21}
        color={theme.colors.surface}
      />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    left: theme.spacing.lg,
    right: theme.spacing.lg,
    bottom: 88,
    minHeight: 48,
    borderRadius: theme.radius.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    zIndex: 20,
    elevation: 8,
  },
  success: { backgroundColor: theme.colors.success },
  error: { backgroundColor: theme.colors.danger },
  text: {
    color: theme.colors.surface,
    fontSize: theme.text.body,
    fontWeight: "800",
    flexShrink: 1,
  },
});
