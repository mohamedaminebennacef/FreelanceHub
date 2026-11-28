import React, { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { EmptyState } from "../components/EmptyState";
import { FormField } from "../components/FormField";
import { MissionCard } from "../components/MissionCard";
import { useAppContext } from "../context/AppContext";
import { commonStyles, theme } from "../theme";
import { AppHeader } from "../components/AppHeader";
import { FilterChip } from "../components/FilterChip";

export function MissionListScreen({ navigation }: any) {
  const { currentUser, users, missions, applications, getFilteredMissions } =
    useAppContext();
  const [keyword, setKeyword] = useState("");
  const [skill, setSkill] = useState("");
  const [minBudget, setMinBudget] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "budget">("date");
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<
    "Toutes" | "Ouvertes" | "Attribuées"
  >("Toutes");

  const freelanceList = getFilteredMissions({
    keyword,
    skill,
    minBudget,
    sortBy,
  });

  const myMissions = useMemo(
    () => missions.filter((mission) => mission.clientId === currentUser?.id),
    [missions, currentUser?.id],
  );

  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  };

  if (!currentUser) {
    return (
      <View style={commonStyles.screen}>
        <EmptyState
          title="Profil non sélectionné"
          description="Veuillez choisir un profil de démonstration dans l'onglet Profil."
        />
      </View>
    );
  }

  if (currentUser.role === "client") {
    const filteredClientMissions = myMissions.filter((mission) => {
      const normalizedKeyword = keyword.trim().toLowerCase();
      const matchesKeyword =
        !normalizedKeyword ||
        mission.title.toLowerCase().includes(normalizedKeyword) ||
        mission.description.toLowerCase().includes(normalizedKeyword);
      const matchesStatus =
        statusFilter === "Toutes" ||
        (statusFilter === "Ouvertes" && mission.status === "Ouverte") ||
        (statusFilter === "Attribuées" && mission.status === "Attribuée");
      return matchesKeyword && matchesStatus;
    });

    return (
      <View style={commonStyles.screen}>
        <AppHeader
          userName={currentUser.name}
          onProfile={() => navigation.navigate("ProfileTab")}
        />
        <ScrollView
          contentContainerStyle={styles.clientScrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              colors={[theme.colors.primary]}
            />
          }
        >
          <View style={commonStyles.content}>
            <Text style={[commonStyles.title, styles.sectionTitle]}>
              Mes missions
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipsScroller}
              contentContainerStyle={styles.filterRow}
            >
              {["Toutes", "Ouvertes", "Attribuées"].map((label) => (
                <FilterChip
                  key={label}
                  label={label}
                  selected={statusFilter === label}
                  onPress={() =>
                    setStatusFilter(
                      label as "Toutes" | "Ouvertes" | "Attribuées",
                    )
                  }
                />
              ))}
            </ScrollView>

            <View style={[styles.searchCard, styles.clientSearchCard]}>
              <Ionicons
                name="search-outline"
                size={21}
                color={theme.colors.mutedText}
              />
              <TextInput
                value={keyword}
                onChangeText={setKeyword}
                placeholder="Rechercher dans mes missions"
                placeholderTextColor={theme.colors.mutedText}
                style={styles.searchInput}
              />
              {keyword ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setKeyword("")}
                >
                  <Ionicons
                    name="close-circle"
                    size={21}
                    color={theme.colors.mutedText}
                  />
                </Pressable>
              ) : null}
            </View>

            {filteredClientMissions.length === 0 ? (
              myMissions.length === 0 ? (
                <EmptyState
                  title="Vous n'avez pas encore publié de mission"
                  description="Publiez votre première mission pour recevoir des candidatures."
                  icon="briefcase-outline"
                  actionLabel="Publier une mission"
                  onAction={() => navigation.navigate("PublishMission")}
                />
              ) : (
                <EmptyState
                  title="Aucune mission trouvée"
                  description="Essayez un autre mot-clé ou changez le statut."
                  icon="search-outline"
                  actionLabel="Réinitialiser la recherche"
                  onAction={() => {
                    setKeyword("");
                    setStatusFilter("Toutes");
                  }}
                />
              )
            ) : (
              filteredClientMissions.map((item) => (
                <MissionCard
                  key={item.id}
                  mission={item}
                  clientName={currentUser.name}
                  applicationCount={
                    applications.filter(
                      (application) => application.missionId === item.id,
                    ).length
                  }
                  onPress={() =>
                    navigation.navigate("MissionDetail", { missionId: item.id })
                  }
                />
              ))
            )}
          </View>
        </ScrollView>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Publier une mission"
          style={styles.fab}
          onPress={() => navigation.navigate("PublishMission")}
        >
          <Ionicons name="add" size={28} color={theme.colors.primaryText} />
        </Pressable>
      </View>
    );
  }

  return (
    <View style={commonStyles.screen}>
      <AppHeader
        userName={currentUser.name}
        onProfile={() => navigation.navigate("ProfileTab")}
      />
      <View style={styles.filterContainer}>
        <View style={styles.searchCard}>
          <Ionicons
            name="search-outline"
            size={21}
            color={theme.colors.mutedText}
          />
          <TextInput
            value={keyword}
            onChangeText={setKeyword}
            placeholder="Rechercher une mission"
            placeholderTextColor={theme.colors.mutedText}
            style={styles.searchInput}
          />
          {keyword ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setKeyword("")}
            >
              <Ionicons
                name="close-circle"
                size={21}
                color={theme.colors.mutedText}
              />
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipsScroller}
          contentContainerStyle={styles.filterRow}
        >
          {["Tous", "React Native", "TypeScript", "UI/UX", "Design"].map(
            (label) => (
              <FilterChip
                key={label}
                label={label}
                selected={label === "Tous" ? skill === "" : skill === label}
                onPress={() => setSkill(label === "Tous" ? "" : label)}
              />
            ),
          )}
        </ScrollView>

        <View style={styles.controlsRow}>
          <View style={styles.budgetField}>
            <Ionicons
              name="cash-outline"
              size={18}
              color={theme.colors.mutedText}
            />
            <TextInput
              value={minBudget}
              onChangeText={setMinBudget}
              placeholder="Budget min."
              placeholderTextColor={theme.colors.mutedText}
              keyboardType="numeric"
              style={styles.budgetInput}
            />
          </View>
          <View style={styles.segment}>
            {(["date", "budget"] as const).map((option) => (
              <Pressable
                key={option}
                onPress={() => setSortBy(option)}
                style={[
                  styles.segmentOption,
                  sortBy === option ? styles.segmentSelected : null,
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    sortBy === option ? styles.segmentTextSelected : null,
                  ]}
                >
                  {option === "date" ? "Date" : "Budget"}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      <Text style={styles.resultCount}>
        {freelanceList.length} mission{freelanceList.length > 1 ? "s" : ""}
      </Text>

      <FlatList
        data={freelanceList}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            colors={[theme.colors.primary]}
          />
        }
        ListEmptyComponent={
          <EmptyState
            title="Aucune mission trouvée"
            description="Essayez un autre mot-clé ou retirez des filtres."
            icon="search-outline"
            actionLabel="Réinitialiser les filtres"
            onAction={() => {
              setKeyword("");
              setSkill("");
              setMinBudget("");
              setSortBy("date");
            }}
          />
        }
        contentContainerStyle={[
          styles.feed,
          freelanceList.length === 0 ? styles.emptyListContent : null,
        ]}
        renderItem={({ item }) => {
          const client = users.find((user) => user.id === item.clientId);
          return (
            <MissionCard
              mission={item}
              clientName={client?.name ?? "Société cliente"}
              applicationCount={
                applications.filter(
                  (application) => application.missionId === item.id,
                ).length
              }
              onPress={() =>
                navigation.navigate("MissionDetail", { missionId: item.id })
              }
              onApply={() =>
                navigation.navigate("Apply", { missionId: item.id })
              }
            />
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  publishButton: {
    flexDirection: "row",
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.lg,
    marginBottom: theme.spacing.md,
  },
  publishButtonText: {
    color: theme.colors.primaryText,
  },
  sortRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.md,
  },
  sortBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginRight: 8,
    backgroundColor: theme.colors.surface,
  },
  sortBtnActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryDark,
  },
  sortText: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  sortLabel: {
    color: theme.colors.mutedText,
    fontWeight: "600",
    marginRight: theme.spacing.sm,
  },
  fab: {
    position: "absolute",
    bottom: 16,
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    elevation: 4,
  },
  filterContainer: {
    backgroundColor: theme.colors.surface,
    paddingVertical: theme.spacing.sm,
  },
  filterRow: {
    height: 52,
    alignItems: "center",
    gap: theme.spacing.sm,
    paddingHorizontal: 12,
  },
  searchCard: {
    flexDirection: "row",
    alignItems: "center",
    height: 44,
    backgroundColor: theme.colors.surfaceElevated,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    paddingHorizontal: theme.spacing.sm,
    marginHorizontal: 12,
    marginBottom: 8,
  },
  clientSearchCard: {
    marginBottom: theme.spacing.md,
  },
  searchInput: {
    flex: 1,
    marginLeft: theme.spacing.sm,
    color: theme.colors.text,
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
    minHeight: 40,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  budgetField: {
    flexDirection: "row",
    alignItems: "center",
    height: 40,
    flex: 1,
    minWidth: 150,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    paddingHorizontal: theme.spacing.sm,
    backgroundColor: theme.colors.surfaceElevated,
  },
  budgetInput: {
    flex: 1,
    height: 40,
    marginLeft: theme.spacing.sm,
    color: theme.colors.text,
  },
  segment: {
    height: 40,
    flexDirection: "row",
    flexShrink: 0,
    borderRadius: theme.radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  segmentOption: {
    width: 72,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.surfaceElevated,
  },
  segmentSelected: {
    backgroundColor: theme.colors.primary,
  },
  segmentText: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "500",
  },
  segmentTextSelected: {
    color: theme.colors.primaryText,
  },
  resultCount: {
    color: theme.colors.mutedText,
    fontSize: 14,
    fontWeight: "500",
    marginBottom: theme.spacing.sm,
  },
  chipsScroller: {
    flexGrow: 0,
    flexShrink: 0,
    height: 52,
  },
  feed: {
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xl,
  },
  clientScrollContent: {
    flexGrow: 1,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  sectionTitle: {
    marginBottom: theme.spacing.sm,
  },
});
