import React, { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { FormField } from "../components/FormField";
import { PrimaryButton } from "../components/PrimaryButton";
import { SocialAuthButtons } from "../components/SocialAuthButtons";
import { useAppContext } from "../context/AppContext";
import { commonStyles, theme } from "../theme";
import { SocialProfile } from "../auth/socialAuth";

export function LoginScreen({ navigation }: any) {
  const { logIn, logInWithProvider } = useAppContext();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const failedAttempts = useRef(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const submit = async () => {
    if (lockedUntil && Date.now() < lockedUntil) return;
    setLoading(true);
    setError("");
    const result = await logIn(email, password);
    setLoading(false);

    if (!result.ok) {
      failedAttempts.current += 1;
      setError(result.error ?? "Email ou mot de passe incorrect");
      if (failedAttempts.current >= 5) {
        const until = Date.now() + 30_000;
        setLockedUntil(until);
        setNow(Date.now());
        setError("Trop de tentatives. Réessayez dans 30 secondes.");
      }
    } else {
      failedAttempts.current = 0;
      setLockedUntil(null);
    }
  };

  const isLocked = !!lockedUntil && now < lockedUntil;
  const social = async (
    provider: "google" | "facebook",
    profile: SocialProfile,
  ) => {
    if (!profile.email) return;
    const result = await logInWithProvider(provider, profile);
    if (!result.ok) setError(result.error ?? "Échec de la connexion sociale.");
    else if (result.needsRole)
      navigation.navigate("ChooseRole", { provider, profile });
  };

  return (
    <KeyboardAvoidingView
      style={commonStyles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Connexion</Text>
        <FormField
          label="Adresse email"
          value={email}
          onChangeText={setEmail}
          placeholder="nom@example.com"
        />
        <FormField
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          placeholder="Votre mot de passe"
          secureTextEntry={!showPassword}
          rightIcon={
            <Pressable onPress={() => setShowPassword((v) => !v)}>
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={21}
                color={theme.colors.mutedText}
              />
            </Pressable>
          }
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton
          title={isLocked ? "Connexion temporairement bloquée" : "Se connecter"}
          onPress={() => void submit()}
          loading={loading}
          disabled={loading || isLocked}
        />

        <View style={styles.demoSection}>
          <Text style={styles.demoTitle}>Comptes de démonstration</Text>
          <View style={styles.demoRow}>
            <Pressable
              style={styles.demoChip}
              onPress={() => {
                setEmail("client1@demo.tn");
                setPassword("demo1234");
              }}
            >
              <Ionicons
                name="briefcase-outline"
                size={18}
                color={theme.colors.primary}
              />
              <Text style={styles.demoText}>Client démo</Text>
            </Pressable>
            <Pressable
              style={styles.demoChip}
              onPress={() => {
                setEmail("freelance1@demo.tn");
                setPassword("demo1234");
              }}
            >
              <Ionicons
                name="person-outline"
                size={18}
                color={theme.colors.primary}
              />
              <Text style={styles.demoText}>Freelance démo</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.or}>ou</Text>
          <View style={styles.line} />
        </View>
        <SocialAuthButtons
          onSelected={(provider, profile) => void social(provider, profile)}
        />
        <Pressable
          style={styles.signupLink}
          onPress={() => navigation.navigate("SignUp")}
        >
          <Text style={styles.signupText}>
            Pas encore de compte ?{" "}
            <Text style={styles.signupStrong}>Créer un compte</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  title: {
    color: theme.colors.text,
    fontSize: 28,
    fontWeight: "900",
    marginBottom: 20,
  },
  error: { color: theme.colors.danger, fontWeight: "700", marginBottom: 12 },
  demoSection: { marginTop: 18 },
  demoTitle: { color: theme.colors.text, fontWeight: "800", marginBottom: 8 },
  demoRow: { flexDirection: "row", gap: 8 },
  demoChip: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 8,
  },
  demoText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 18 },
  line: { flex: 1, height: 1, backgroundColor: theme.colors.divider },
  or: { color: theme.colors.mutedText, marginHorizontal: 10 },
  signupLink: { alignItems: "center", marginTop: 18 },
  signupText: { color: theme.colors.mutedText },
  signupStrong: { color: theme.colors.primary, fontWeight: "800" },
});
