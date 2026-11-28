import React, { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { theme } from "../theme";

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: "default" | "numeric";
  error?: string;
  hint?: string;
  secureTextEntry?: boolean;
  rightIcon?: React.ReactNode;
}

export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  keyboardType = "default",
  error,
  hint,
  secureTextEntry,
  rightIcon,
}: FormFieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrap}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.mutedText}
          multiline={multiline}
          keyboardType={keyboardType}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          secureTextEntry={secureTextEntry}
          style={[
            styles.input,
            multiline ? styles.multiline : null,
            rightIcon ? styles.inputWithIcon : null,
            focused ? styles.focused : null,
            error ? styles.inputError : null,
          ]}
        />
        {rightIcon ? <View style={styles.rightIcon}>{rightIcon}</View> : null}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={14} color={theme.colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.lg,
  },
  label: {
    fontSize: theme.text.caption,
    fontWeight: "700",
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  inputWrap: {
    position: "relative",
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    color: theme.colors.text,
    backgroundColor: theme.colors.surfaceElevated,
  },
  focused: {
    borderColor: theme.colors.primary,
    borderWidth: 2,
  },
  inputError: {
    borderColor: theme.colors.danger,
  },
  inputWithIcon: {
    paddingRight: 48,
  },
  rightIcon: {
    position: "absolute",
    right: 12,
    top: 10,
  },
  multiline: {
    minHeight: 110,
    textAlignVertical: "top",
    paddingTop: theme.spacing.md,
  },
  hint: {
    marginTop: theme.spacing.xs,
    color: theme.colors.mutedText,
    fontSize: theme.text.caption,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xs,
  },
  errorText: {
    color: theme.colors.danger,
    fontSize: theme.text.caption,
    flex: 1,
  },
});
