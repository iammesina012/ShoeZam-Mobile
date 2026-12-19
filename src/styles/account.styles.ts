import { StyleSheet } from "react-native";
import type { Colors } from "@/theme/colors";

export const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    // ---------- Profile Section ----------
    profileSection: {
      alignItems: "center",
      paddingVertical: 20,
    },
    profileInfo: {
      marginTop: 20,
      paddingHorizontal: 20,
      alignItems: "center",
      gap: 4,
    },
    profileName: {
      fontSize: 18,
      fontWeight: "bold",
      color: colors.primary,
    },
    profileEmail: {
      fontSize: 14,
      fontWeight: "normal",
      color: colors.primary,
    },
    // ---------- Divider ----------
    sectionDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginHorizontal: 20,
    },
    // ---------- Sections ----------
    section: {
      paddingVertical: 20,
      paddingHorizontal: 20,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 600,
      color: colors.primary,
    },
    darkModeRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 4,
      gap: 12,
    },
    darkModeText: {
      flex: 1,
      fontSize: 14,
      fontWeight: "normal",
      color: colors.primary,
    },
    notificationsContainer: {
      marginTop: -12,
    },
    // ---------- Log Out Button ----------
    logoutContainer: {
      alignItems: "center",
      paddingHorizontal: 20,
    },
    logoutButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      marginTop: 16,
      paddingHorizontal: 12,
      width: "100%",
      height: 44,
      borderWidth: 1,
      borderRadius: 24,
      borderColor: colors.accent,
      gap: 8,
    },
    logoutText: {
      color: colors.accent,
    },
    logoutError: {
      marginTop: 12,
      color: colors.accent,
      fontSize: 13,
      textAlign: "center",
    },
  });
