import { StyleSheet } from "react-native";
import type { Colors } from "@/theme/colors";

export const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 32,
    },
    documentPicker: {
      flexDirection: "row",
      padding: 4,
      borderRadius: 12,
      backgroundColor: colors.surface,
    },
    documentButton: {
      flex: 1,
      minHeight: 44,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 9,
    },
    selectedDocumentButton: {
      backgroundColor: colors.background,
    },
    documentButtonText: {
      color: colors.fieldValue,
      fontSize: 14,
      fontWeight: "600",
    },
    selectedDocumentButtonText: {
      color: colors.accent,
    },
    notice: {
      marginTop: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
    },
    noticeTitle: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "700",
    },
    noticeText: {
      marginTop: 5,
      color: colors.fieldValue,
      fontSize: 13,
      lineHeight: 19,
    },
    documentTitle: {
      marginTop: 26,
      marginBottom: 4,
      color: colors.primary,
      fontSize: 20,
      fontWeight: "700",
    },
    section: {
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    sectionTitle: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: "700",
    },
    sectionBody: {
      marginTop: 8,
      color: colors.fieldValue,
      fontSize: 14,
      lineHeight: 22,
    },
  });
