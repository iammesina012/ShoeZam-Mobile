import type { Colors } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: 16,
      gap: 12,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.borderStrong,
      borderRadius: 14,
      padding: 14,
      gap: 12,
    },
    details: {
      flex: 1,
      gap: 4,
    },
    label: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: "600",
    },
    description: {
      color: colors.secondary,
      fontSize: 12,
      lineHeight: 17,
    },
    error: {
      color: colors.accent,
      fontSize: 13,
      lineHeight: 19,
    },
    retry: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "700",
    },
  });
