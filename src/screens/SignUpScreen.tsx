import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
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

export function SignUpScreen({ navigation }: any) {
  const { signUp, logInWithProvider } = useAppContext();
  const [role, setRole] = useState<"client" | "freelance" | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState("");
  const [loading, setLoading] = useState(false);
  const logoTranslate = useRef(new Animated.Value(0)).current;
  const logoRotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Petite boucle rebondissante pour rendre le logo FreelanceHub vivant.
    const animation = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(logoTranslate, {
            toValue: -8,
            duration: 700,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(logoRotate, {
            toValue: 1,
            duration: 700,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(logoTranslate, {
            toValue: 0,
            duration: 700,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(logoRotate, {
            toValue: 0,
            duration: 700,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [logoRotate, logoTranslate]);

  const submit = async () => {
    setLoading(true);
    setGeneralError("");
    const result = await signUp({
      name,
      email,
      password,
      confirmPassword,
      role,
    });
    setLoading(false);
    if (!result.ok) {
      setErrors(result.errors ?? {});
      setGeneralError(result.error ?? "");
    }
  };

  const social = async (
    provider: "google" | "facebook",
    profile: SocialProfile,
  ) => {
    if (!profile.email) return;
    const result = await logInWithProvider(provider, profile);
    if (!result.ok)
      setGeneralError(result.error ?? "Échec de la connexion sociale.");
    else if (result.needsRole)
      navigation.navigate("ChooseRole", { provider, profile });
  };

  const eye = (visible: boolean, toggle: () => void) => (
    <Pressable onPress={toggle} accessibilityRole="button">
      <Ionicons
        name={visible ? "eye-off-outline" : "eye-outline"}
        size={21}
        color={theme.colors.mutedText}
      />
    </Pressable>
  );

  return (
    <KeyboardAvoidingView
      style={commonStyles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View
          style={[
            styles.logoWrap,
            {
              transform: [
                { translateY: logoTranslate },
                {
                  rotate: logoRotate.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["-3deg", "3deg"],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.logoMark}>
            <Text style={styles.logoMarkText}>F</Text>
          </View>
          <Text style={styles.logoText}>FreelanceHub</Text>
        </Animated.View>
        <Text style={styles.title}>Créer votre compte</Text>
        <Text style={styles.subtitle}>
          Choisissez d’abord votre rôle. Il restera fixé pour ce compte.
        </Text>

        <View style={styles.roleGrid}>
          {(
            [
              ["freelance", "Je cherche des missions", "search-outline"],
              ["client", "Je publie des missions", "megaphone-outline"],
            ] as const
          ).map(([value, label, icon]) => (
            <Pressable
              key={value}
              style={[
                styles.roleCard,
                role === value ? styles.roleSelected : null,
              ]}
              onPress={() => {
                setRole(value);
                setErrors((e) => ({ ...e, role: "" }));
              }}
            >
              <Ionicons
                name={icon as any}
                size={28}
                color={
                  role === value ? theme.colors.primary : theme.colors.mutedText
                }
              />
              <Text style={styles.roleTitle}>{label}</Text>
              {role === value ? (
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={theme.colors.primary}
                />
              ) : null}
            </Pressable>
          ))}
        </View>
        {errors.role ? (
          <Text style={styles.fieldError}>{errors.role}</Text>
        ) : null}

        <FormField
          label="Nom complet"
          value={name}
          onChangeText={setName}
          placeholder="Votre nom"
          error={errors.name}
        />
        <FormField
          label="Adresse email"
          value={email}
          onChangeText={setEmail}
          placeholder="nom@example.com"
          error={errors.email}
        />
        <FormField
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          placeholder="Au moins 6 caractères"
          secureTextEntry={!showPassword}
          error={errors.password}
          rightIcon={eye(showPassword, () => setShowPassword((v) => !v))}
        />
        <FormField
          label="Confirmation"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Retapez le mot de passe"
          secureTextEntry={!showPassword}
          error={errors.confirmPassword}
        />

        {generalError ? (
          <Text style={styles.fieldError}>{generalError}</Text>
        ) : null}
        <PrimaryButton
          title="Créer mon compte"
          onPress={() => void submit()}
          loading={loading}
          disabled={loading}
        />

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.or}>ou</Text>
          <View style={styles.line} />
        </View>
        <SocialAuthButtons
          onSelected={(provider, profile) => void social(provider, profile)}
        />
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
    marginBottom: 6,
  },
  subtitle: { color: theme.colors.mutedText, marginBottom: 18, lineHeight: 20 },
  roleGrid: { flexDirection: "row", gap: 10, marginBottom: 8 },
  roleCard: {
    flex: 1,
    minHeight: 118,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 16,
    backgroundColor: theme.colors.surface,
    padding: 14,
    justifyContent: "space-between",
  },
  roleSelected: {
    borderColor: theme.colors.primary,
    borderWidth: 2,
    backgroundColor: theme.colors.primarySoft,
  },
  roleTitle: { color: theme.colors.text, fontWeight: "800", marginTop: 8 },
  fieldError: {
    color: theme.colors.danger,
    fontWeight: "700",
    marginBottom: 10,
  },
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 18 },
  line: { flex: 1, height: 1, backgroundColor: theme.colors.divider },
  or: { color: theme.colors.mutedText, marginHorizontal: 10 },
  logoWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  logoMark: {
    width: 58,
    height: 58,
    borderRadius: 17,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  logoMarkText: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "900",
  },
  logoText: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "900",
    marginTop: 8,
  },
});
