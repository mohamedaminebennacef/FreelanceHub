import React from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppContext } from "../context/AppContext";
import { commonStyles, theme } from "../theme";
import { AppHeader } from "../components/AppHeader";
import { Avatar } from "../components/Avatar";
import { PrimaryButton } from "../components/PrimaryButton";
import { DangerButton } from "../components/DangerButton";

export function ProfileScreen({ navigation }: any) {
  const {
    users,
    currentUser,
    selectUser,
    logOut,
    resetDemoData,
    storageMessage,
  } = useAppContext();

  const logout = () => {
    Alert.alert("Se déconnecter", "Voulez-vous fermer votre session ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Se déconnecter",
        style: "destructive",
        onPress: () => void logOut(),
      },
    ]);
  };

  const reset = () => {
    Alert.alert(
      "Réinitialiser",
      "Toutes les données locales seront restaurées et vous serez déconnecté.",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Réinitialiser",
          style: "destructive",
          onPress: () => void resetDemoData(),
        },
      ],
    );
  };

  if (!currentUser) {
    return <View style={commonStyles.screen} />;
  }

  const providerLabel =
    currentUser.provider === "local"
      ? "Compte local"
      : currentUser.provider === "google"
        ? "Google"
        : "Facebook";

  return (
    <View style={commonStyles.screen}>
      <AppHeader userName={currentUser.name} onProfile={() => undefined} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.summary}>
          <Avatar name={currentUser.name} size={76} />
          <Text style={styles.name}>{currentUser.name}</Text>
          <Text style={styles.email}>{currentUser.email}</Text>
          <View style={styles.badges}>
            <View style={styles.roleBadge}>
              <Text style={styles.badgeText}>
                {currentUser.role === "client" ? "CLIENT" : "FREELANCE"}
              </Text>
            </View>
            <View style={styles.providerBadge}>
              <Ionicons
                name={
                  currentUser.provider === "google"
                    ? "logo-google"
                    : currentUser.provider === "facebook"
                      ? "logo-facebook"
                      : "shield-checkmark-outline"
                }
                size={14}
                color={theme.colors.primary}
              />
              <Text style={styles.badgeText}>{providerLabel}</Text>
            </View>
          </View>
        </View>
        {storageMessage ? (
          <Text style={styles.storage}>{storageMessage}</Text>
        ) : null}
        <PrimaryButton
          title="Se déconnecter"
          onPress={logout}
          icon={<Ionicons name="log-out-outline" size={20} color="#FFFFFF" />}
        />
        <View style={{ height: 12 }} />
        <DangerButton
          title="Réinitialiser les données de démo"
          onPress={reset}
        />
        <View style={styles.demoSection}>
          <Text style={styles.sectionTitle}>Changer de profil démo</Text>
          <Text style={styles.sectionHint}>
            Bascule instantanée entre les 4 clients et les 6 freelances fictifs.
          </Text>
          {users.map((user) => {
            const selected = user.id === currentUser.id;
            return (
              <Pressable
                key={user.id}
                accessibilityRole="button"
                accessibilityLabel={`Utiliser le profil ${user.name}`}
                onPress={() => void selectUser(user.id)}
                style={({ pressed }) => [
                  styles.profileCard,
                  selected ? styles.profileCardSelected : null,
                  pressed ? styles.profileCardPressed : null,
                ]}
              >
                <Avatar name={user.name} size={44} />
                <View style={styles.profileText}>
                  <Text style={styles.profileName}>{user.name}</Text>
                  <Text style={styles.profileMeta}>
                    {user.role === "client" ? "Client" : "Freelance"} •{" "}
                    {user.email}
                  </Text>
                </View>
                {selected ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color={theme.colors.primary}
                  />
                ) : (
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={theme.colors.mutedText}
                  />
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  summary: { alignItems: "center", marginBottom: 24 },
  name: {
    color: theme.colors.text,
    fontSize: 21,
    fontWeight: "900",
    marginTop: 12,
  },
  email: { color: theme.colors.mutedText, marginTop: 4 },
  badges: { flexDirection: "row", gap: 8, marginTop: 12 },
  roleBadge: {
    borderRadius: 999,
    backgroundColor: theme.colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  providerBadge: {
    borderRadius: 999,
    backgroundColor: theme.colors.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  badgeText: { color: theme.colors.primary, fontWeight: "800", fontSize: 12 },
  storage: {
    color: theme.colors.danger,
    marginBottom: 12,
    textAlign: "center",
  },
  demoSection: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 4,
  },
  sectionHint: {
    color: theme.colors.mutedText,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: theme.spacing.sm,
  },
  profileCard: {
    minHeight: 64,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
    flexDirection: "row",
    alignItems: "center",
  },
  profileCardSelected: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft,
  },
  profileCardPressed: {
    opacity: 0.72,
  },
  profileText: {
    flex: 1,
    marginHorizontal: theme.spacing.sm,
  },
  profileName: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: "800",
  },
  profileMeta: {
    color: theme.colors.mutedText,
    fontSize: 12,
    marginTop: 3,
  },
});
