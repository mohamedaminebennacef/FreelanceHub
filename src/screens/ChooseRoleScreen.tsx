import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PrimaryButton } from "../components/PrimaryButton";
import { useAppContext } from "../context/AppContext";
import { commonStyles, theme } from "../theme";

export function ChooseRoleScreen({ route, navigation }: any) {
  const { provider, profile } = route.params;
  const { completeSocialSignUp } = useAppContext();
  const [role, setRole] = useState<"client" | "freelance" | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const confirm = async () => {
    if (!role) {
      setError("Choisissez un rôle.");
      return;
    }
    setLoading(true);
    const result = await completeSocialSignUp(provider, profile, role);
    setLoading(false);
    if (!result.ok) setError(result.error ?? "Impossible de créer le compte.");
  };

  return (
    <View style={[commonStyles.screen, styles.container]}>
      <Text style={styles.title}>Votre premier compte social</Text>
      <Text style={styles.subtitle}>
        Choisissez un rôle pour {profile.name}. Il sera fixé pour ce compte.
      </Text>
      <View style={styles.grid}>
        {(
          [
            ["freelance", "Je cherche des missions", "search-outline"],
            ["client", "Je publie des missions", "megaphone-outline"],
          ] as const
        ).map(([value, label, icon]) => (
          <Pressable
            key={value}
            style={[styles.card, role === value ? styles.selected : null]}
            onPress={() => setRole(value)}
          >
            <Ionicons
              name={icon as any}
              size={30}
              color={
                role === value ? theme.colors.primary : theme.colors.mutedText
              }
            />
            <Text style={styles.cardText}>{label}</Text>
            {role === value ? (
              <Ionicons
                name="checkmark-circle"
                size={22}
                color={theme.colors.primary}
              />
            ) : null}
          </Pressable>
        ))}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton
        title="Confirmer le rôle"
        onPress={() => void confirm()}
        loading={loading}
        disabled={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: {
    color: theme.colors.text,
    fontSize: 26,
    fontWeight: "900",
    marginBottom: 8,
  },
  subtitle: { color: theme.colors.mutedText, marginBottom: 20, lineHeight: 20 },
  grid: { gap: 12, marginBottom: 16 },
  card: {
    minHeight: 110,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 16,
    backgroundColor: theme.colors.surface,
    padding: 16,
    justifyContent: "space-between",
  },
  selected: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft,
  },
  cardText: { color: theme.colors.text, fontWeight: "800", fontSize: 16 },
  error: { color: theme.colors.danger, fontWeight: "700", marginBottom: 12 },
});
