import React, { useMemo } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { EmptyState } from "../components/EmptyState";
import { StatusBadge } from "../components/StatusBadge";
import { AppHeader } from "../components/AppHeader";
import { Avatar } from "../components/Avatar";
import { useAppContext } from "../context/AppContext";
import { commonStyles, theme } from "../theme";

export function MyApplicationsScreen({ navigation }: any) {
  const { currentUser, applications, missions } = useAppContext();

  const myApplications = useMemo(() => {
    if (!currentUser) {
      return [];
    }

    return applications
      .filter((item) => item.freelanceId === currentUser.id)
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [applications, currentUser]);

  if (!currentUser || currentUser.role !== "freelance") {
    return (
      <View style={commonStyles.screen}>
        <EmptyState
          title="Vue indisponible"
          description="Cette section est réservée aux profils freelance."
        />
      </View>
    );
  }

  return (
    <View style={commonStyles.screen}>
      <AppHeader userName={currentUser.name} onProfile={() => undefined} />
      <Text style={[commonStyles.title, styles.screenTitle]}>
        Mes candidatures
      </Text>
      <FlatList
        style={styles.list}
        data={myApplications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          myApplications.length === 0 ? styles.emptyListContent : null,
        ]}
        renderItem={({ item }) => {
          const mission = missions.find((m) => m.id === item.missionId);
          return (
            <View style={styles.card}>
              <View style={styles.avatarContainer}>
                <Avatar name={mission?.title || "Mission"} size={44} />
                <View style={styles.info}>
                  <Text style={styles.title}>
                    {mission?.title ?? "Mission introuvable"}
                  </Text>
                  <Text style={styles.meta}>
                    Tarif proposé: {item.proposedRate} DT
                  </Text>
                </View>
              </View>
              <Text style={styles.message}>{item.message}</Text>
              <StatusBadge status={item.status} />
            </View>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            title="Aucune candidature pour le moment"
            description="Postulez à une mission pour suivre ici l'état de vos candidatures."
            icon="paper-plane-outline"
            actionLabel="Parcourir les missions"
            onAction={() => navigation.navigate("MissionList")}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  avatarContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.sm,
  },
  info: {
    flex: 1,
    marginLeft: theme.spacing.sm,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.text,
    marginBottom: 4,
  },
  meta: {
    color: theme.colors.mutedText,
    marginBottom: 6,
  },
  message: {
    color: theme.colors.text,
    marginBottom: 10,
  },
  listContent: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  list: {
    flex: 1,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  screenTitle: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
});
