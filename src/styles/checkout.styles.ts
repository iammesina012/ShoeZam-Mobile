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
      paddingBottom: 24,
    },
    section: {
      marginBottom: 24,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.primary,
    },
    sectionCard: {
      borderWidth: 1,
      borderColor: colors.borderStrong,
      borderRadius: 14,
      padding: 16,
    },
    addressSummary: {
      color: colors.primary,
      fontSize: 14,
      lineHeight: 21,
    },
    addressInlineName: {
      flexShrink: 1,
      fontWeight: "700",
    },
    addressPhone: {
      color: colors.secondary,
      flexShrink: 0,
    },
    addressContactRow: {
      flexDirection: "row",
      alignItems: "baseline",
    },
    addressDetails: {
      marginTop: 4,
      color: colors.detail,
      fontSize: 12,
      lineHeight: 18,
    },
    addressAction: {
      minHeight: 48,
      borderRadius: 12,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 8,
    },
    addressActionText: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "600",
    },
    paymentRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    paymentIcon: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    paymentName: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: "600",
    },
    paymentDetails: {
      flex: 1,
      gap: 4,
    },
    paymentDescription: {
      color: colors.secondary,
      fontSize: 12,
      lineHeight: 17,
    },
    paymentAction: {
      color: colors.accent,
      fontSize: 13,
      fontWeight: "600",
    },
    selectionScreen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    addressListContent: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 24,
      flexGrow: 1,
    },
    addressCard: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.borderStrong,
      borderRadius: 14,
      padding: 14,
      marginBottom: 12,
      gap: 12,
    },
    addressCardSelected: {
      borderColor: colors.accent,
    },
    radioButton: {
      paddingVertical: 8,
    },
    selectableAddress: {
      flex: 1,
    },
    deleteAddressButton: {
      minHeight: 52,
      marginTop: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    deleteAddressButtonText: {
      color: colors.accent,
      fontSize: 15,
      fontWeight: "600",
    },
    editButton: {
      padding: 8,
    },
    addAddressButton: {
      minHeight: 52,
      borderRadius: 12,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 8,
      marginTop: 16,
    },
    addAddressButtonDisabled: {
      opacity: 0.6,
    },
    addAddressButtonText: {
      color: colors.white,
      fontSize: 15,
      fontWeight: "600",
    },
    formContent: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 28,
      gap: 16,
    },
    inputRow: {
      flexDirection: "row",
      gap: 12,
    },
    inputColumn: {
      flex: 1,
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
    orderError: {
      color: colors.accent,
      fontSize: 13,
      lineHeight: 18,
      textAlign: "center",
      marginBottom: 12,
    },
    multilineInput: {
      minHeight: 76,
      paddingTop: 12,
      textAlignVertical: "top",
    },
    formFooter: {
      backgroundColor: colors.background,
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 8,
    },
  });
