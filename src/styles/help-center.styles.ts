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
    introCard: {
      alignItems: "center",
      paddingHorizontal: 20,
      paddingVertical: 24,
      borderRadius: 16,
      backgroundColor: colors.surface,
    },
    introIcon: {
      width: 56,
      height: 56,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 28,
      backgroundColor: colors.background,
    },
    title: {
      marginTop: 14,
      color: colors.primary,
      fontSize: 20,
      fontWeight: "700",
    },
    subtitle: {
      marginTop: 8,
      color: colors.fieldValue,
      fontSize: 14,
      lineHeight: 21,
      textAlign: "center",
    },
    sectionTitle: {
      marginTop: 28,
      marginBottom: 12,
      color: colors.primary,
      fontSize: 17,
      fontWeight: "700",
    },
    faqList: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    faqItem: {
      paddingVertical: 4,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    questionRow: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    question: {
      flex: 1,
      color: colors.primary,
      fontSize: 15,
      fontWeight: "600",
    },
    answer: {
      paddingRight: 28,
      paddingBottom: 14,
      color: colors.fieldValue,
      fontSize: 14,
      lineHeight: 21,
    },
    contactNote: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 24,
    },
    contactText: {
      flex: 1,
      color: colors.secondary,
      fontSize: 13,
      lineHeight: 19,
    },
  });
