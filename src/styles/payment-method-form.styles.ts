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
    formContent: {
      flexGrow: 1,
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 24,
      gap: 18,
    },
    demoNotice: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
      borderRadius: 12,
      backgroundColor: colors.surface,
      padding: 12,
    },
    demoNoticeText: {
      flex: 1,
      color: colors.secondary,
      fontSize: 13,
      lineHeight: 19,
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
    inputError: {
      borderColor: colors.accent,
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
    saveError: {
      color: colors.accent,
      fontSize: 13,
      lineHeight: 18,
      textAlign: "center",
      marginBottom: 12,
    },
    saveButtonText: {
      color: colors.white,
      fontSize: 15,
      fontWeight: "600",
    },
    invalidState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 24,
    },
    invalidMessage: {
      color: colors.primary,
      fontSize: 16,
      textAlign: "center",
    },
    backButton: {
      minHeight: 44,
      justifyContent: "center",
      paddingHorizontal: 20,
      marginTop: 16,
    },
    backButtonText: {
      color: colors.accent,
      fontWeight: "600",
    },
  });
