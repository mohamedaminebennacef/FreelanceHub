import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../theme";

export function SectionHeader({
  title,
  count,
}: {
  title: string;
  count?: number;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      {count !== undefined ? <Text style={styles.count}>{count}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.text.body,
    fontWeight: "800",
  },
  count: {
    color: theme.colors.mutedText,
    fontSize: theme.text.caption,
    fontWeight: "700",
  },
});
