import type { Colors } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const createStyles = (colors: Colors) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: "center",
      alignItems: "center",
    },
    container: {
      width: 300,
      backgroundColor: colors.popup,
      borderRadius: 16,
      padding: 20,
      alignItems: "center",
    },
    title: {
      fontSize: 20,
      fontWeight: "bold",
      color: colors.primary,
      textAlign: "center",
    },
    message: {
      color: colors.secondary,
      textAlign: "center",
      lineHeight: 20,
      marginTop: 8,
    },
    buttons: {
      flexDirection: "row",
      width: "100%",
      gap: 12,
      marginTop: 24,
    },
    cancelButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 8,
      backgroundColor: colors.popupButton,
      alignItems: "center",
      justifyContent: "center",
    },
    confirmButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 8,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    cancelButtonText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.primary,
    },
    confirmButtonText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.white,
    },
  });
