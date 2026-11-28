import React, { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../theme";
import {
  getDemoProfiles,
  registerSocialPicker,
  signInWithFacebook,
  signInWithGoogle,
  SocialProfile,
} from "../auth/socialAuth";

// Boutons sociaux partagés; le reste de l’application ne connaît pas le fournisseur OAuth.
export function SocialAuthButtons({
  onSelected,
}: {
  onSelected: (provider: "google" | "facebook", profile: SocialProfile) => void;
}) {
  const [visible, setVisible] = useState(false);
  const [provider, setProvider] = useState<"google" | "facebook" | null>(null);
  const [pendingResolve, setPendingResolve] = useState<
    ((profile: SocialProfile | null) => void) | null
  >(null);

  useEffect(() => {
    registerSocialPicker((socialProvider, resolve) => {
      setProvider(socialProvider);
      setPendingResolve(() => resolve);
      setVisible(true);
    });
  }, []);

  const choose = (profile: SocialProfile) => {
    pendingResolve?.(profile);
    setVisible(false);
    setPendingResolve(null);
  };

  const cancel = () => {
    pendingResolve?.(null);
    setVisible(false);
    setPendingResolve(null);
  };

  const start = async (socialProvider: "google" | "facebook") => {
    try {
      const profile =
        socialProvider === "google"
          ? await signInWithGoogle()
          : await signInWithFacebook();
      onSelected(socialProvider, profile);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Connexion annulée";
      // L’écran appelant affiche son propre message si nécessaire.
      onSelected(socialProvider, {
        providerId: "cancelled",
        name: "",
        email: "",
      });
    }
  };

  const profiles = provider ? getDemoProfiles(provider) : [];

  return (
    <View>
      <Pressable style={styles.google} onPress={() => void start("google")}>
        <View style={styles.googleMark}>
          <Text style={styles.googleMarkText}>G</Text>
        </View>
        <Text style={styles.googleText}>Continuer avec Google</Text>
      </Pressable>
      <Pressable style={styles.facebook} onPress={() => void start("facebook")}>
        <Ionicons name="logo-facebook" size={20} color="#FFFFFF" />
        <Text style={styles.facebookText}>Continuer avec Facebook</Text>
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={cancel}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <Text style={styles.modalTitle}>
              Choisir un compte {provider === "google" ? "Google" : "Facebook"}
            </Text>
            <Text style={styles.demoLabel}>
              Mode démonstration — comptes fictifs
            </Text>
            {profiles.map((profile) => (
              <Pressable
                key={profile.providerId}
                style={styles.profileRow}
                onPress={() => choose(profile)}
              >
                <View style={styles.profileAvatar}>
                  <Text style={styles.profileInitial}>{profile.name[0]}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.profileName}>{profile.name}</Text>
                  <Text style={styles.profileEmail}>{profile.email}</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={theme.colors.mutedText}
                />
              </Pressable>
            ))}
            <Pressable style={styles.cancel} onPress={cancel}>
              <Text style={styles.cancelText}>Annuler</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  google: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginBottom: 10,
  },
  googleMark: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 3,
    borderTopColor: "#EA4335",
    borderRightColor: "#FBBC05",
    borderBottomColor: "#34A853",
    borderLeftColor: "#4285F4",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  googleMarkText: {
    color: "#4285F4",
    fontWeight: "900",
    fontSize: 16,
  },
  googleText: { color: "#202124", fontWeight: "800" },
  facebook: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: "#1877F2",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  facebookText: { color: "#FFFFFF", fontWeight: "800" },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.72)",
    justifyContent: "center",
    padding: 20,
  },
  sheet: {
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  modalTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 6,
  },
  demoLabel: { color: theme.colors.warning, fontSize: 12, marginBottom: 14 },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  profileAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: theme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  profileInitial: {
    color: theme.colors.primary,
    fontWeight: "900",
    fontSize: 16,
  },
  profileName: { color: theme.colors.text, fontWeight: "800" },
  profileEmail: { color: theme.colors.mutedText, fontSize: 12, marginTop: 2 },
  cancel: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  cancelText: { color: theme.colors.mutedText, fontWeight: "700" },
});
