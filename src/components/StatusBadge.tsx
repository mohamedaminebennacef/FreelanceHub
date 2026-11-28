import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { ApplicationStatus, MissionStatus } from "../models/types";
import { theme } from "../theme";

type Status = MissionStatus | ApplicationStatus;

function getColors(status: Status) {
  switch (status) {
    case "Ouverte":
      return { bg: theme.colors.successSoft, text: theme.colors.success };
    case "Attribuée":
      return { bg: theme.colors.primarySoft, text: theme.colors.primaryDark };
    case "Acceptée":
      return { bg: theme.colors.successSoft, text: theme.colors.success };
    case "Refusée":
      return { bg: theme.colors.dangerSoft, text: theme.colors.danger };
    default:
      return { bg: theme.colors.warningSoft, text: theme.colors.warningText };
  }
}

export function StatusBadge({ status }: { status: Status }) {
  const colors = getColors(status);

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[styles.text, { color: colors.text }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 12,
    fontWeight: "700",
  },
});
