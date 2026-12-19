import type { Colors } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    keyboardAvoidingView: {
      flex: 1,
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 28,
    },
    photoSection: {
      alignItems: "center",
      marginBottom: 28,
    },
    photoButton: {
      width: 112,
      height: 112,
      position: "relative",
    },
    editPhotoBadge: {
      position: "absolute",
      right: 0,
      bottom: 0,
      width: 36,
      height: 36,
      borderRadius: 18,
      borderWidth: 3,
      borderColor: colors.background,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    statsRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 28,
      paddingVertical: 16,
      borderRadius: 12,
      backgroundColor: colors.surface,
    },
    statItem: {
      flex: 1,
      alignItems: "center",
      gap: 2,
    },
    statValue: {
      color: colors.primary,
      fontSize: 17,
      fontWeight: "700",
    },
    statLabel: {
      color: colors.secondary,
      fontSize: 13,
    },
    statDivider: {
      width: 1,
      alignSelf: "stretch",
      backgroundColor: colors.border,
    },
    formSection: {
      gap: 18,
    },
    sectionTitle: {
      color: colors.primary,
      fontSize: 18,
      fontWeight: "700",
      marginBottom: 2,
    },
    inputGroup: {
      gap: 7,
    },
    inputLabel: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "600",
    },
    input: {
      minHeight: 48,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      borderRadius: 12,
      paddingHorizontal: 14,
      color: colors.fieldValue,
      fontSize: 15,
    },
    inputReadOnly: {
      backgroundColor: colors.surface,
      color: colors.secondary,
    },
    inputError: {
      borderColor: colors.accent,
    },
    successNotice: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "600",
    },
    fieldError: {
      color: colors.accent,
      fontSize: 12,
      lineHeight: 16,
    },
    footer: {
      backgroundColor: colors.background,
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 8,
    },
    saveButton: {
      minHeight: 52,
      borderRadius: 12,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    saveButtonDisabled: {
      opacity: 0.6,
    },
    saveButtonText: {
      color: colors.white,
      fontSize: 15,
      fontWeight: "600",
    },
  });
