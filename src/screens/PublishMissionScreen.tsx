import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { FormField } from "../components/FormField";
import { useAppContext } from "../context/AppContext";
import { PublishMissionInput } from "../models/types";
import { commonStyles, theme } from "../theme";
import { Ionicons } from "@expo/vector-icons";
import { Toast } from "../components/Toast";
import { PrimaryButton } from "../components/PrimaryButton";

const emptyForm: PublishMissionInput = {
  title: "",
  description: "",
  skills: "",
  budget: "",
  deadline: "",
};

export function PublishMissionScreen({ navigation }: any) {
  const { currentUser, publishMission } = useAppContext();
  const [form, setForm] = useState<PublishMissionInput>(emptyForm);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState("");
  const submittingRef = useRef(false);

  const update = (key: keyof PublishMissionInput, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onSubmit = async () => {
    if (submittingRef.current || isSubmitting) {
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setError("");

    const result = await publishMission(form);
    submittingRef.current = false;
    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? "Erreur de validation.");
      return;
    }

    setForm(emptyForm);
    setToast("Mission publiée avec succès.");
    setTimeout(() => navigation.goBack(), 350);
  };

  if (!currentUser || currentUser.role !== "client") {
    return (
      <View style={commonStyles.screen}>
        <Text style={commonStyles.paragraph}>
          Cette vue est réservée aux clients.
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={commonStyles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.formContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleContainer}>
          <Text style={commonStyles.title}>Publier une mission</Text>
        </View>
        <FormField
          label="Titre"
          value={form.title}
          onChangeText={(v) => update("title", v)}
        />
        <FormField
          label="Description"
          value={form.description}
          onChangeText={(v) => update("description", v)}
          multiline
        />
        <FormField
          label="Compétences (séparées par virgule)"
          value={form.skills}
          onChangeText={(v) => update("skills", v)}
          placeholder="react native, typescript"
        />
        <FormField
          label="Budget"
          value={form.budget}
          onChangeText={(v) => update("budget", v)}
          keyboardType="numeric"
          placeholder="1200"
        />
        <FormField
          label="Délai (ex: 2026-12-20)"
          value={form.deadline}
          onChangeText={(v) => update("deadline", v)}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={[
            styles.submitButton,
            isSubmitting ? styles.submitDisabled : null,
          ]}
          onPress={() => void onSubmit()}
          disabled={isSubmitting}
        >
          <Ionicons
            name={isSubmitting ? "hourglass-outline" : "paper-plane-outline"}
            size={20}
            color={theme.colors.primaryText}
          />
          <Text style={styles.submitText}>
            {isSubmitting ? "Publication..." : "Publier"}
          </Text>
        </Pressable>
        {toast ? <Toast message={toast} onHide={() => setToast("")} /> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  error: {
    marginBottom: theme.spacing.sm,
    color: theme.colors.danger,
    fontWeight: "700",
  },
  submitButton: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    minHeight: 48,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: theme.spacing.xl,
  },
  submitDisabled: {
    backgroundColor: theme.colors.gray,
  },
  submitText: {
    color: theme.colors.primaryText,
    fontWeight: "800",
  },
  formContent: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.xl,
    paddingBottom: theme.spacing.xl,
  },
  titleContainer: {
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
  },
});
