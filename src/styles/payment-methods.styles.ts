import type { Colors } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    savedMethodsContent: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 24,
    },
    savedMethodCard: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.borderStrong,
      borderRadius: 14,
      padding: 14,
      marginBottom: 12,
      gap: 12,
    },
    methodIcon: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    methodDetails: {
      flex: 1,
      gap: 3,
    },
    methodName: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: "600",
    },
    accountName: {
      color: colors.secondary,
      fontSize: 12,
    },
    maskedIdentifier: {
      color: colors.fieldValue,
      fontSize: 13,
    },
    methodActions: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    actionButton: {
      width: 32,
      height: 40,
      alignItems: "center",
      justifyContent: "center",
    },
    footer: {
      backgroundColor: colors.background,
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 8,
    },
    addButton: {
      minHeight: 52,
      borderRadius: 12,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 8,
    },
    removeError: {
      color: colors.accent,
      fontSize: 13,
      lineHeight: 18,
      textAlign: "center",
      marginBottom: 12,
    },
    addButtonText: {
      color: colors.white,
      fontSize: 15,
      fontWeight: "600",
    },
  });
