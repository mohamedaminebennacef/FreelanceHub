import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PrimaryButton } from "./PrimaryButton";
import { theme } from "../theme";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: keyof typeof Ionicons.glyphMap;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

export function EmptyState({
  title,
  description,
  icon = "briefcase-outline",
  actionLabel,
  onAction,
  compact = false,
}: EmptyStateProps) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.container,
        compact ? styles.compactContainer : null,
        { opacity },
      ]}
    >
      <View
        style={[styles.iconCircle, compact ? styles.compactIconCircle : null]}
      >
        <Ionicons
          name={icon}
          size={compact ? 28 : 44}
          color={theme.colors.primary}
        />
      </View>
      <Text style={[styles.title, compact ? styles.compactTitle : null]}>
        {title}
      </Text>
      <Text
        style={[styles.description, compact ? styles.compactDescription : null]}
      >
        {description}
      </Text>
      {actionLabel && onAction ? (
        <View style={styles.action}>
          <PrimaryButton title={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 300,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingVertical: 48,
  },
  compactContainer: {
    flex: 0,
    minHeight: 180,
    width: "100%",
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#E7F3FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: theme.spacing.md,
  },
  compactIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  title: {
    maxWidth: 280,
    fontSize: 20,
    fontWeight: "800",
    color: theme.colors.text,
    textAlign: "center",
    marginBottom: theme.spacing.sm,
  },
  compactTitle: { fontSize: 17 },
  description: {
    maxWidth: 280,
    fontSize: 15,
    color: theme.colors.mutedText,
    lineHeight: 22,
    textAlign: "center",
  },
  compactDescription: { fontSize: 14 },
  action: {
    width: 220,
    maxWidth: "100%",
    marginTop: 20,
  },
});
