import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Mission } from "../models/types";
import { getCategoryColor, theme } from "../theme";
import { StatusBadge } from "./StatusBadge";
import { Ionicons } from "@expo/vector-icons";
import { Avatar } from "./Avatar";
import { SkillChip } from "./SkillChip";

interface MissionCardProps {
  mission: Mission;
  onPress: () => void;
  clientName?: string;
  applicationCount?: number;
  onApply?: () => void;
}

export function MissionCard({
  mission,
  onPress,
  clientName = "Société Atlas Digital",
  applicationCount = 0,
  onApply,
}: MissionCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed ? styles.pressed : null]}
    >
      <View style={styles.header}>
        <Avatar name={clientName} size={44} />
        <View style={styles.authorBlock}>
          <Text style={styles.author}>{clientName}</Text>
          <Text style={styles.timestamp}>
            {relativeDate(mission.createdAt)}
          </Text>
        </View>
        <StatusBadge status={mission.status} />
      </View>

      <Text style={styles.title}>{mission.title}</Text>
      <Text style={styles.description} numberOfLines={2}>
        {mission.description}
      </Text>

      <View style={styles.categoryRow}>
        {mission.category ? (
          <View
            style={[
              styles.categoryChip,
              { backgroundColor: getCategoryColor(mission.category) },
            ]}
          >
            <Text style={styles.categoryText}>{mission.category}</Text>
          </View>
        ) : null}
        {mission.location ? (
          <View style={styles.locationChip}>
            <Ionicons
              name="location-outline"
              size={14}
              color={theme.colors.mutedText}
            />
            <Text style={styles.locationText}>{mission.location}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.skills}>
        {mission.skills.map((skill) => (
          <SkillChip key={skill} label={skill} />
        ))}
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Ionicons
            name="cash-outline"
            size={17}
            color={theme.colors.primary}
          />
          <Text style={styles.metaText}>{mission.budget} DT</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons
            name="calendar-outline"
            size={17}
            color={theme.colors.mutedText}
          />
          <Text style={styles.metaText}>{mission.deadline}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons
            name="people-outline"
            size={17}
            color={theme.colors.mutedText}
          />
          <Text style={styles.metaText}>{applicationCount}</Text>
        </View>
      </View>

      <View style={styles.divider} />
      <View style={styles.actions}>
        <Pressable style={styles.action} onPress={onPress}>
          <Ionicons name="eye-outline" size={19} color={theme.colors.primary} />
          <Text style={styles.actionText}>Voir</Text>
        </Pressable>
        {onApply ? (
          <Pressable style={styles.action} onPress={onApply}>
            <Ionicons
              name="send-outline"
              size={19}
              color={theme.colors.primary}
            />
            <Text style={styles.actionText}>Postuler</Text>
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}

function relativeDate(createdAt: number): string {
  const days = Math.max(0, Math.floor((Date.now() - createdAt) / 86400000));
  if (days === 0) return "Aujourd’hui";
  if (days === 1) return "il y a 1 jour";
  return `il y a ${days} jours`;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    ...theme.shadow,
  },
  pressed: { opacity: 0.92 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.md,
  },
  authorBlock: { flex: 1, marginLeft: theme.spacing.sm },
  author: {
    fontSize: theme.text.body,
    fontWeight: "800",
    color: theme.colors.text,
  },
  timestamp: {
    marginTop: 2,
    fontSize: theme.text.caption,
    color: theme.colors.mutedText,
  },
  title: {
    fontSize: theme.text.title,
    fontWeight: "800",
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  description: {
    fontSize: theme.text.body,
    color: theme.colors.mutedText,
    lineHeight: 21,
    marginBottom: theme.spacing.md,
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  categoryChip: {
    height: 28,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 10,
    justifyContent: "center",
  },
  categoryText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  locationChip: {
    height: 28,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  locationText: {
    color: theme.colors.mutedText,
    fontSize: 12,
    fontWeight: "700",
  },
  skills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: theme.spacing.lg,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
  },
  metaText: {
    fontSize: theme.text.caption,
    color: theme.colors.text,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.divider,
    marginVertical: theme.spacing.md,
  },
  actions: { flexDirection: "row", justifyContent: "space-around" },
  action: {
    minHeight: 44,
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing.sm,
  },
  actionText: {
    color: theme.colors.primary,
    fontSize: theme.text.caption,
    fontWeight: "800",
  },
});
