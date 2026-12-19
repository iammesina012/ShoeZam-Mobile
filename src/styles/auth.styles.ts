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
      flexGrow: 1,
      justifyContent: "center",
      paddingHorizontal: 24,
      paddingVertical: 32,
    },
    registerContent: {
      paddingVertical: 8,
    },
    authContent: {
      width: "100%",
      maxWidth: 480,
      alignSelf: "center",
      gap: 20,
    },
    registerAuthContent: {
      gap: 10,
    },
    intro: {
      alignItems: "center",
      gap: 8,
      marginBottom: 4,
    },
    registerIntro: {
      gap: 6,
      marginBottom: 0,
    },
    title: {
      color: colors.primary,
      fontSize: 26,
      fontWeight: "700",
      textAlign: "center",
    },
    registerTitle: {
      fontSize: 24,
    },
    subtitle: {
      color: colors.fieldValue,
      fontSize: 14,
      lineHeight: 20,
      textAlign: "center",
    },
    registerSubtitle: {
      fontSize: 13,
      lineHeight: 18,
    },
    modeSwitch: {
      flexDirection: "row",
      minHeight: 52,
      padding: 4,
      borderRadius: 29,
      backgroundColor: colors.surface,
    },
    registerModeSwitch: {
      minHeight: 48,
      padding: 2,
    },
    modeOption: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 25,
      paddingHorizontal: 10,
    },
    modeOptionActive: {
      backgroundColor: colors.accent,
    },
    modeOptionText: {
      color: colors.fieldValue,
      fontSize: 15,
      fontWeight: "600",
    },
    registerModeOptionText: {
      fontSize: 14,
    },
    modeOptionTextActive: {
      color: colors.white,
    },
    formSection: {
      gap: 18,
    },
    registerFormSection: {
      gap: 10,
    },
    inputGroup: {
      gap: 8,
    },
    registerInputGroup: {
      gap: 4,
    },
    inputLabel: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: "700",
    },
    registerInputLabel: {
      fontSize: 13,
    },
    inputContainer: {
      minHeight: 56,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 15,
      borderRadius: 18,
      backgroundColor: colors.surface,
    },
    inputContainerError: {
      borderWidth: 1,
      borderColor: colors.accent,
    },
    inputIcon: {
      color: colors.fieldValue,
    },
    input: {
      flex: 1,
      minWidth: 0,
      minHeight: 52,
      paddingVertical: 0,
      color: colors.fieldValue,
      fontSize: 15,
    },
    registerInput: {
      minHeight: 44,
      fontSize: 14,
    },
    fieldError: {
      color: colors.accent,
      fontSize: 12,
      lineHeight: 16,
    },
    forgotPasswordLink: {
      alignSelf: "flex-end",
    },
    forgotPasswordText: {
      color: colors.accent,
      fontSize: 13,
      fontWeight: "600",
    },
    resendLink: {
      alignSelf: "center",
    },
    resendLinkText: {
      color: colors.accent,
      fontSize: 14,
      fontWeight: "600",
    },
    resendLinkTextDisabled: {
      color: colors.secondary,
    },
    sentBox: {
      gap: 4,
      padding: 14,
      borderRadius: 12,
      backgroundColor: colors.surface,
    },
    sentTitle: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: "700",
    },
    submitNotice: {
      color: colors.fieldValue,
      fontSize: 13,
      lineHeight: 19,
    },
    errorNotice: {
      color: colors.accent,
      fontSize: 13,
      lineHeight: 19,
    },
    submitButton: {
      minHeight: 54,
      borderRadius: 29,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 2,
    },
    registerSubmitButton: {
      minHeight: 46,
      borderRadius: 24,
      marginTop: 0,
    },
    submitButtonDisabled: {
      opacity: 0.65,
    },
    submitButtonText: {
      color: colors.white,
      fontSize: 16,
      fontWeight: "700",
    },
    registerSubmitButtonText: {
      fontSize: 15,
    },
  });
