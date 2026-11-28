import React, { useMemo, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Avatar } from "../components/Avatar";
import { EmptyState } from "../components/EmptyState";
import { PrimaryButton } from "../components/PrimaryButton";
import { SecondaryButton } from "../components/SecondaryButton";
import { SkillChip } from "../components/SkillChip";
import { StatusBadge } from "../components/StatusBadge";
import { useAppContext } from "../context/AppContext";
import { commonStyles, getCategoryColor, theme } from "../theme";

function relativeDate(createdAt: number): string {
  const days = Math.max(0, Math.floor((Date.now() - createdAt) / 86400000));
  if (days === 0) return "Aujourd’hui";
  if (days === 1) return "il y a 1 jour";
  return `il y a ${days} jours`;
}

export function MissionDetailScreenNew({ route, navigation }: any) {
  const { missionId } = route.params;
  const {
    currentUser,
    missions,
    applications,
    users,
    acceptMissionApplication,
    rejectMissionApplication,
  } = useAppContext();
  const [expanded, setExpanded] = useState(false);
  const applicationsRef = useRef<any>(null);
  const scrollRef = useRef<any>(null);
  const acceptingRef = useRef(false);

  const mission = missions.find((item) => item.id === missionId);
  const missionApplications = useMemo(
    () =>
      applications
        .filter((item) => item.missionId === missionId)
        .sort((a, b) => b.createdAt - a.createdAt),
    [applications, missionId],
  );

  if (!mission) {
    return (
      <View style={commonStyles.screen}>
        <EmptyState
          title="Mission introuvable"
          description="Cette mission n'existe plus ou l'identifiant est invalide."
          icon="alert-circle-outline"
        />
        <View style={{ paddingHorizontal: 20 }}>
          <SecondaryButton
            title="Retour"
            onPress={() => navigation.goBack()}
            icon={
              <Ionicons
                name="arrow-back"
                size={18}
                color={theme.colors.primary}
              />
            }
          />
        </View>
      </View>
    );
  }

  const client = users.find((item) => item.id === mission.clientId);
  const isOwner = currentUser?.id === mission.clientId;
  const isFreelance = currentUser?.role === "freelance";
  const myApplication = missionApplications.find(
    (item) => item.freelanceId === currentUser?.id,
  );
  const acceptedApplication = missionApplications.find(
    (item) => item.status === "Acceptée",
  );
  const acceptedFreelancer = acceptedApplication
    ? users.find((item) => item.id === acceptedApplication.freelanceId)
    : null;
  const clientPublished = missions.filter(
    (item) => item.clientId === mission.clientId,
  ).length;
  const clientAttributed = missions.filter(
    (item) => item.clientId === mission.clientId && item.status === "Attribuée",
  ).length;
  const lines = mission.description.split("\n");
  const shouldCollapse = lines.length > 6;

  const onAccept = async (applicationId: string) => {
    if (acceptingRef.current) return;
    acceptingRef.current = true;
    const result = await acceptMissionApplication(mission.id, applicationId);
    acceptingRef.current = false;
    if (!result.ok) Alert.alert("Refus", result.error ?? "Opération refusée.");
  };

  const onReject = async (applicationId: string) => {
    if (acceptingRef.current) return;
    acceptingRef.current = true;
    const result = await rejectMissionApplication(mission.id, applicationId);
    acceptingRef.current = false;
    if (!result.ok) {
      Alert.alert("Refus", result.error ?? "Opération refusée.");
    } else {
      Alert.alert(
        "Candidature refusée",
        "Le freelance peut voir le nouveau statut dans ses candidatures.",
      );
    }
  };

  const bottom = () => {
    if (isOwner) {
      return (
        <View style={styles.stickyBar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.stickyLabel}>
              {mission.status === "Attribuée"
                ? "Mission attribuée"
                : "Mission ouverte"}
            </Text>
            <Text style={styles.stickyMeta}>
              {missionApplications.length} candidature(s)
            </Text>
          </View>
          <SecondaryButton
            title="Voir les candidatures"
            onPress={() => {
              applicationsRef.current?.measureLayout(
                scrollRef.current as never,
                (_x: number, y: number) =>
                  scrollRef.current?.scrollTo({
                    y: Math.max(0, y - 12),
                    animated: true,
                  }),
                () => undefined,
              );
            }}
          />
        </View>
      );
    }
    if (!isFreelance) {
      return (
        <View style={styles.stickyBar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.stickyLabel}>Budget {mission.budget} DT</Text>
          </View>
        </View>
      );
    }
    if (mission.status === "Attribuée") {
      return (
        <View style={styles.stickyBar}>
          <PrimaryButton
            title="Mission attribuée"
            onPress={() => undefined}
            disabled
          />
        </View>
      );
    }
    if (myApplication) {
      return (
        <View style={styles.stickyBar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.stickyLabel}>Budget {mission.budget} DT</Text>
            <Text style={styles.stickyMeta}>Vous avez déjà postulé</Text>
          </View>
          <View style={{ width: 150 }}>
            <PrimaryButton
              title="Déjà postulé"
              onPress={() => undefined}
              disabled
            />
          </View>
        </View>
      );
    }
    return (
      <View style={styles.stickyBar}>
        <View style={{ flex: 1 }}>
          <Text style={styles.stickyLabel}>Budget</Text>
          <Text style={styles.stickyMeta}>{mission.budget} DT</Text>
        </View>
        <View style={{ width: 170 }}>
          <PrimaryButton
            title="Postuler"
            onPress={() =>
              navigation.navigate("Apply", { missionId: mission.id })
            }
            icon={
              <Ionicons
                name="send-outline"
                size={18}
                color={theme.colors.primaryText}
              />
            }
          />
        </View>
      </View>
    );
  };

  return (
    <View style={commonStyles.screen}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.headerCard}>
          <View style={styles.authorRow}>
            <Avatar name={client?.name ?? "Client"} size={52} />
            <View style={styles.authorText}>
              <Text style={styles.authorName}>{client?.name ?? "Client"}</Text>
              <Text style={styles.authorMeta}>
                Membre • {client?.city ?? mission.location ?? "Tunisie"}
              </Text>
            </View>
            <StatusBadge status={mission.status} />
          </View>
          <Text style={styles.timestamp}>
            {relativeDate(mission.createdAt)}
          </Text>
          <Text style={styles.title}>{mission.title}</Text>
          <View style={styles.tagRow}>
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
            {mission.experienceLevel ? (
              <View style={styles.levelChip}>
                <Text style={styles.levelText}>{mission.experienceLevel}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.infoGrid}>
          {[
            ["cash-outline", "Budget", `${mission.budget} DT`],
            ["calendar-outline", "Délai", mission.deadline],
            ["location-outline", "Lieu", mission.location ?? "À distance"],
            [
              "people-outline",
              "Candidatures",
              String(missionApplications.length),
            ],
          ].map(([icon, label, value]) => (
            <View key={label} style={styles.infoTile}>
              <Ionicons
                name={icon as any}
                size={20}
                color={theme.colors.primary}
              />
              <View>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          {(shouldCollapse && !expanded ? lines.slice(0, 6) : lines).map(
            (line, index) =>
              line.startsWith("• ") ? (
                <View key={index} style={styles.bulletRow}>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.bulletText}>
                    {line.replace("• ", "")}
                  </Text>
                </View>
              ) : (
                <Text key={index} style={styles.descriptionText}>
                  {line}
                </Text>
              ),
          )}
          {shouldCollapse ? (
            <Pressable onPress={() => setExpanded((value) => !value)}>
              <Text style={styles.expandText}>
                {expanded ? "Voir moins" : "Voir plus"}
              </Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Compétences requises</Text>
          <View style={styles.skillsRow}>
            {mission.skills.map((skill) => (
              <SkillChip key={skill} label={skill} />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>À propos du client</Text>
          <View style={styles.clientCard}>
            <Avatar name={client?.name ?? "Client"} size={48} />
            <View style={{ flex: 1 }}>
              <Text style={styles.clientName}>{client?.name ?? "Client"}</Text>
              <Text style={styles.clientBio}>
                {client?.bio ??
                  "Entreprise fictive à la recherche de talents qualifiés."}
              </Text>
              <Text style={styles.clientStats}>
                {clientPublished} missions publiées • {clientAttributed}{" "}
                attribuées • {client?.city ?? "Tunisie"}
              </Text>
            </View>
          </View>
        </View>

        <View ref={applicationsRef} style={styles.applicationsSection}>
          {isOwner ? (
            <>
              <Text style={styles.sectionTitle}>
                Candidatures reçues ({missionApplications.length})
              </Text>
              {mission.status === "Attribuée" && acceptedFreelancer ? (
                <View style={styles.assignedBanner}>
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={theme.colors.success}
                  />
                  <Text style={styles.assignedText}>
                    Mission attribuée à {acceptedFreelancer.name}
                  </Text>
                </View>
              ) : null}
              {missionApplications.length === 0 ? (
                <EmptyState
                  title="Aucune candidature reçue"
                  description="Les freelances intéressés apparaîtront ici."
                  icon="people-outline"
                  compact
                />
              ) : (
                missionApplications.map((item) => {
                  const freelancer = users.find(
                    (user) => user.id === item.freelanceId,
                  );
                  const refused =
                    mission.status === "Attribuée" && item.status === "Refusée";
                  const accepted = item.status === "Acceptée";
                  const canAccept =
                    mission.status === "Ouverte" &&
                    item.status === "En attente";
                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.applicationCard,
                        accepted ? styles.acceptedCard : null,
                        refused ? styles.refusedCard : null,
                      ]}
                    >
                      <View style={styles.appHeader}>
                        <Avatar
                          name={freelancer?.name ?? "Freelance"}
                          size={44}
                        />
                        <View style={{ flex: 1, marginLeft: 10 }}>
                          <Text style={styles.appName}>
                            {freelancer?.name ?? "Freelance"}
                          </Text>
                          <Text style={styles.appMeta}>
                            {freelancer?.city ?? "Tunisie"} •{" "}
                            {relativeDate(item.createdAt)}
                          </Text>
                        </View>
                        <StatusBadge status={item.status} />
                      </View>
                      <View style={styles.skillsRow}>
                        {freelancer?.skills?.map((skill) => (
                          <SkillChip key={skill} label={skill} />
                        ))}
                      </View>
                      <Text style={styles.appRate}>
                        {item.proposedRate} DT proposés
                      </Text>
                      <Text style={styles.appMessage}>{item.message}</Text>
                      {accepted ? (
                        <Text style={styles.acceptedLabel}>
                          Candidature sélectionnée
                        </Text>
                      ) : refused ? (
                        <Text style={styles.refusedLabel}>
                          Candidature refusée
                        </Text>
                      ) : canAccept ? (
                        <View style={styles.applicationActions}>
                          <Pressable
                            style={styles.acceptButton}
                            onPress={() =>
                              Alert.alert(
                                "Accepter cette candidature ?",
                                `Attribuer la mission à ${freelancer?.name ?? "ce freelance"} ?`,
                                [
                                  { text: "Annuler", style: "cancel" },
                                  {
                                    text: "Accepter",
                                    onPress: () => void onAccept(item.id),
                                  },
                                ],
                              )
                            }
                          >
                            <Ionicons
                              name="checkmark-circle-outline"
                              size={20}
                              color={theme.colors.primaryText}
                            />
                            <Text style={styles.acceptText}>Accepter</Text>
                          </Pressable>
                          <Pressable
                            style={styles.rejectButton}
                            onPress={() =>
                              Alert.alert(
                                "Refuser cette candidature ?",
                                `Refuser la candidature de ${freelancer?.name ?? "ce freelance"} ?`,
                                [
                                  { text: "Annuler", style: "cancel" },
                                  {
                                    text: "Refuser",
                                    style: "destructive",
                                    onPress: () => void onReject(item.id),
                                  },
                                ],
                              )
                            }
                          >
                            <Ionicons
                              name="close-circle-outline"
                              size={20}
                              color="#FFFFFF"
                            />
                            <Text style={styles.rejectText}>Refuser</Text>
                          </Pressable>
                        </View>
                      ) : null}
                    </View>
                  );
                })
              )}
            </>
          ) : isFreelance ? (
            <>
              <Text style={styles.sectionTitle}>
                {missionApplications.length} freelance(s) ont déjà postulé
              </Text>
              {myApplication ? (
                <View style={styles.applicationCard}>
                  <Text style={styles.sectionTitle}>Votre candidature</Text>
                  <Text style={styles.appRate}>
                    {myApplication.proposedRate} DT proposés
                  </Text>
                  <Text style={styles.appMessage}>{myApplication.message}</Text>
                  <StatusBadge status={myApplication.status} />
                </View>
              ) : null}
            </>
          ) : (
            <View>
              <Text style={styles.sectionTitle}>Candidatures</Text>
              <Text style={styles.infoMeta}>
                Les détails sont réservés au client propriétaire de la mission.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
      {bottom()}
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: { padding: 16, paddingBottom: 96 },
  headerCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 16,
    ...theme.shadow,
  },
  authorRow: { flexDirection: "row", alignItems: "center" },
  authorText: { flex: 1, marginLeft: 10 },
  authorName: { color: theme.colors.text, fontWeight: "800", fontSize: 16 },
  authorMeta: { color: theme.colors.mutedText, marginTop: 3 },
  timestamp: { color: theme.colors.mutedText, fontSize: 12, marginTop: 8 },
  title: {
    color: theme.colors.text,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "900",
    marginTop: 12,
  },
  tagRow: { flexDirection: "row", gap: 8, marginTop: 12 },
  categoryChip: {
    height: 30,
    borderRadius: 999,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  categoryText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },
  levelChip: {
    height: 30,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  levelText: { color: theme.colors.text, fontSize: 12, fontWeight: "700" },
  infoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  infoTile: {
    width: "48.5%",
    minHeight: 72,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoLabel: { color: theme.colors.mutedText, fontSize: 12 },
  infoValue: { color: theme.colors.text, fontWeight: "800", marginTop: 3 },
  section: {
    marginTop: 18,
    backgroundColor: theme.colors.surface,
    borderRadius: 14,
    padding: 16,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 10,
  },
  descriptionText: {
    color: theme.colors.text,
    lineHeight: 22,
    marginBottom: 4,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginVertical: 3,
  },
  bulletDot: { color: theme.colors.primary, width: 20, fontWeight: "900" },
  bulletText: { color: theme.colors.text, flex: 1, lineHeight: 21 },
  expandText: { color: theme.colors.primary, fontWeight: "800", marginTop: 8 },
  skillsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  clientCard: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  clientName: { color: theme.colors.text, fontWeight: "900" },
  clientBio: { color: theme.colors.mutedText, lineHeight: 19, marginTop: 4 },
  clientStats: {
    color: theme.colors.primary,
    fontSize: 12,
    marginTop: 6,
    fontWeight: "700",
  },
  applicationsSection: { marginTop: 18 },
  assignedBanner: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: theme.colors.successSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    marginBottom: 10,
  },
  assignedText: { color: theme.colors.success, fontWeight: "800", flex: 1 },
  applicationCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  acceptedCard: { borderWidth: 2, borderColor: theme.colors.success },
  refusedCard: { opacity: 0.58 },
  appHeader: { flexDirection: "row", alignItems: "center" },
  appName: { color: theme.colors.text, fontWeight: "900" },
  appMeta: { color: theme.colors.mutedText, fontSize: 12, marginTop: 3 },
  appRate: { color: theme.colors.primary, fontWeight: "900", marginTop: 10 },
  appMessage: { color: theme.colors.text, lineHeight: 20, marginTop: 6 },
  acceptedLabel: {
    color: theme.colors.success,
    fontWeight: "900",
    marginTop: 8,
  },
  refusedLabel: {
    color: theme.colors.mutedText,
    fontWeight: "800",
    marginTop: 8,
  },
  acceptButton: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: theme.colors.success,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  acceptText: { color: "#FFFFFF", fontWeight: "900" },
  rejectButton: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: theme.colors.danger,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  rejectText: { color: "#FFFFFF", fontWeight: "900" },
  infoMeta: { color: theme.colors.mutedText },
  stickyBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: 76,
    borderTopWidth: 1,
    borderTopColor: theme.colors.divider,
    backgroundColor: theme.colors.surface,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
  },
  stickyLabel: { color: theme.colors.text, fontWeight: "900" },
  stickyMeta: { color: theme.colors.mutedText, fontSize: 12, marginTop: 3 },
  applicationActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
});
