import type { Colors } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    listContent: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 24,
      gap: 12,
    },
    markAll: {
      alignSelf: "flex-end",
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.accent,
    },
    markAllDisabled: {
      opacity: 0.4,
    },
    markAllText: {
      color: colors.accent,
      fontSize: 13,
      fontWeight: "600",
    },
    seeAll: {
      alignSelf: "center",
      paddingHorizontal: 24,
      paddingVertical: 10,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.accent,
    },
    seeAllText: {
      color: colors.accent,
      fontSize: 13,
      fontWeight: "600",
    },
    card: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    unreadCard: {
      backgroundColor: colors.surface,
      borderColor: colors.surface,
    },
    icon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
    },
    body: {
      flex: 1,
      gap: 4,
    },
    message: {
      color: colors.primary,
      fontSize: 14,
      lineHeight: 20,
    },
    unreadMessage: {
      fontWeight: "700",
    },
    date: {
      color: colors.secondary,
      fontSize: 12,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.accent,
    },
  });
