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
import { commonStyles, theme } from "../theme";
import { Ionicons } from "@expo/vector-icons";
import { Toast } from "../components/Toast";

export function ApplyScreen({ route, navigation }: any) {
  const { missionId } = route.params;
  const { currentUser, applyToMission, missions } = useAppContext();

  const [message, setMessage] = useState("");
  const [proposedRate, setProposedRate] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState("");
  const submittingRef = useRef(false);

  const mission = missions.find((item) => item.id === missionId);

  const onSubmit = async () => {
    if (submittingRef.current || isSubmitting) {
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setError("");

    const result = await applyToMission(missionId, { message, proposedRate });
    submittingRef.current = false;
    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? "Impossible de postuler.");
      return;
    }

    setToast("Votre candidature a été envoyée.");
    setTimeout(() => navigation.goBack(), 350);
  };

  if (!currentUser || currentUser.role !== "freelance") {
    return (
      <View style={commonStyles.screen}>
        <Text style={commonStyles.paragraph}>
          Cette vue est réservée aux freelances.
        </Text>
      </View>
    );
  }

  if (!mission) {
    return (
      <View style={commonStyles.screen}>
        <Text style={commonStyles.paragraph}>Mission introuvable.</Text>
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
        <Text style={commonStyles.title}>Postuler à: {mission.title}</Text>
        <FormField
          label="Message"
          value={message}
          onChangeText={setMessage}
          multiline
          placeholder="Présentez votre approche et vos délais."
        />
        <FormField
          label="Tarif proposé"
          value={proposedRate}
          onChangeText={setProposedRate}
          keyboardType="numeric"
          placeholder="Exemple: 1300"
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={[
            styles.submitButton,
            isSubmitting ? styles.submitDisabled : null,
          ]}
          disabled={isSubmitting}
          onPress={() => void onSubmit()}
        >
          <Ionicons
            name={isSubmitting ? "hourglass-outline" : "send-outline"}
            size={20}
            color={theme.colors.primaryText}
          />
          <Text style={styles.submitText}>
            {isSubmitting ? "Envoi..." : "Envoyer ma candidature"}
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
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
});
