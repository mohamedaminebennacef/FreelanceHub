import React, { useMemo, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { EmptyState } from "../components/EmptyState";
import { StatusBadge } from "../components/StatusBadge";
import { useAppContext } from "../context/AppContext";
import { commonStyles, theme } from "../theme";
import { Ionicons } from "@expo/vector-icons";
import { AppHeader } from "../components/AppHeader";
import { Avatar } from "../components/Avatar";
import { SkillChip } from "../components/SkillChip";
import { PrimaryButton } from "../components/PrimaryButton";
import { Toast } from "../components/Toast";
import { MissionDetailScreenNew } from "./MissionDetailScreenNew";

export function MissionDetailScreen(props: any) {
  return <MissionDetailScreenNew {...props} />;
}

function LegacyMissionDetailScreen({ route, navigation }: any) {
  const { mission } = route.params;
  const { currentUser: user } = useAppContext();
  const [applied, setApplied] = useState(false);
  const scrollRef = useRef<any>(null);

  const isAuthor = mission.author.id === user?.id;

  const handleApply = () => {
    // Logic to apply for the mission
    setApplied(true);
  };

  const handleScrollTo = (ref: any) => {
    scrollRef.current?.scrollToOffset({
      animated: true,
      offset: ref.current?.offsetTop,
    });
  };

  const handleAccept = (_applicationId: string) => undefined;

  return (
    <View style={{ flex: 1 }}>
      <AppHeader onProfile={() => undefined} />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.detailCard}>
          <View style={styles.authorRow}>
            <Pressable
              onPress={() =>
                navigation.navigate("Profile", { userId: mission.author.id })
              }
            >
              <Avatar name={mission.author.name} size={50} />
            </Pressable>
            <View style={styles.authorText}>
              <Text style={styles.authorName}>{mission.author.name}</Text>
              <Text style={styles.authorMeta}>
                {mission.author.role} - {mission.author.company}
              </Text>
            </View>
            {isAuthor && <StatusBadge status="Ouverte" />}
          </View>
          <Text style={styles.title}>{mission.title}</Text>
          <Text style={styles.description}>{mission.description}</Text>
          <View style={styles.skillsRow}>
            {mission.skills.map((skill: any) => (
              <SkillChip key={skill.id} label={skill.name} />
            ))}
          </View>
        </View>
        <View style={styles.infoGrid}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Location</Text>
            <Text style={styles.infoValue}>{mission.location}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Budget</Text>
            <Text style={styles.infoValue}>${mission.budget}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Duration</Text>
            <Text style={styles.infoValue}>{mission.duration} weeks</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Posted</Text>
            <Text style={styles.infoValue}>
              {new Date(mission.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
        <View style={styles.applicationsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Applications</Text>
            <Text style={styles.countBadge}>
              <Text style={styles.countText}>{mission.applicants.length}</Text>{" "}
              applied
            </Text>
          </View>
          {mission.applicants.length === 0 ? (
            <EmptyState
              title="Aucune candidature"
              description="Aucune candidature pour le moment."
            />
          ) : (
            mission.applicants.map((applicant: any) => (
              <View key={applicant.id} style={styles.appCard}>
                <View style={styles.appHeader}>
                  <View style={styles.appIdentity}>
                    <Text style={styles.appName}>{applicant.name}</Text>
                    <Text style={styles.appRate}>
                      ${applicant.proposedRate}/hr
                    </Text>
                  </View>
                  <StatusBadge status={applicant.status} />
                </View>
                <Text style={styles.appMessage}>{applicant.coverLetter}</Text>
                <View style={styles.acceptButton}>
                  <Pressable onPress={() => handleAccept(applicant.id)}>
                    <Text style={styles.acceptButtonText}>Accept</Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
      {isAuthor && (
        <View style={styles.stickyBar}>
          <Text style={styles.appliedText}>
            You have {mission.applicants.length} applicants
          </Text>
          <PrimaryButton
            title="View Applicants"
            onPress={() =>
              navigation.navigate("Applicants", { missionId: mission.id })
            }
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 100,
  },
  detailCard: {
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    ...theme.shadow,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  authorText: {
    flex: 1,
    marginLeft: theme.spacing.sm,
  },
  authorName: {
    fontWeight: "600",
    color: theme.colors.text,
  },
  authorMeta: {
    fontSize: 12,
    color: theme.colors.mutedText,
  },
  title: {
    marginTop: theme.spacing.md,
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.text,
  },
  description: {
    marginTop: theme.spacing.sm,
    fontSize: 15,
    color: theme.colors.text,
    lineHeight: 22,
  },
  skillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  infoGrid: {
    marginTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.md,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.lg,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    minWidth: 120,
  },
  infoLabel: {
    fontSize: 12,
    color: theme.colors.mutedText,
  },
  infoValue: {
    fontSize: 14,
    color: theme.colors.text,
    fontWeight: "500",
  },
  applicationsSection: {
    marginTop: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: theme.colors.text,
  },
  countBadge: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.md,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  countText: {
    color: theme.colors.primaryText,
    fontWeight: "500",
  },
  appCard: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    ...theme.shadow,
  },
  appHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  appIdentity: {
    flex: 1,
    marginLeft: theme.spacing.sm,
  },
  appName: {
    fontWeight: "600",
    color: theme.colors.text,
  },
  appRate: {
    marginTop: 4,
    fontSize: 14,
    color: theme.colors.primary,
  },
  appMessage: {
    marginTop: 8,
    color: theme.colors.text,
  },
  acceptButton: {
    minHeight: 48,
    marginTop: theme.spacing.sm,
    backgroundColor: theme.colors.success,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.md,
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  acceptButtonDisabled: {
    backgroundColor: theme.colors.gray,
  },
  acceptButtonText: {
    color: theme.colors.primaryText,
  },
  stickyBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    ...theme.shadow,
  },
  appliedText: {
    marginBottom: theme.spacing.sm,
    textAlign: "center",
    color: theme.colors.mutedText,
  },
});
