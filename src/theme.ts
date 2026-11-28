import { StyleSheet } from "react-native";

// Les couleurs et dimensions centralisées permettent de garder une interface cohérente.
export const theme = {
  colors: {
    primary: "#4C9AFF",
    primaryDark: "#78B5FF",
    primarySoft: "#17304D",
    primaryText: "#FFFFFF",
    background: "#101214",
    surface: "#181A1F",
    surfaceElevated: "#22252B",
    text: "#F5F7FA",
    mutedText: "#A7ADB7",
    divider: "#343840",
    border: "#343840",
    success: "#55C878",
    successSoft: "#183426",
    warning: "#F7C65B",
    warningText: "#FFD878",
    warningSoft: "#3A3019",
    danger: "#FF667D",
    dangerSoft: "#402128",
    info: "#4C9AFF",
    gray: "#A7ADB7",
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    pill: 999,
  },
  text: {
    caption: 13,
    body: 15,
    title: 20,
  },
  shadow: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 3,
  },
  avatarPalette: ["#4C9AFF", "#55C878", "#A78BFA", "#F59B63", "#50C5C5"],
};

export function getCategoryColor(category?: string): string {
  const colors: Record<string, string> = {
    Développement: "#4C9AFF",
    Design: "#A78BFA",
    Rédaction: "#55C878",
    Marketing: "#F59B63",
    Vidéo: "#FF667D",
    Traduction: "#50C5C5",
    Saisie: "#F7C65B",
  };
  return category
    ? (colors[category] ?? theme.colors.primary)
    : theme.colors.primary;
}

export const commonStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
  },
  title: {
    fontSize: theme.text.title,
    fontWeight: "700",
    color: theme.colors.text,
  },
  paragraph: {
    fontSize: theme.text.body,
    color: theme.colors.text,
    lineHeight: 22,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
    ...theme.shadow,
  },
});
