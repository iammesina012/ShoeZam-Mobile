import type { Colors } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    listContent: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 24,
      gap: 16,
    },
    orderCard: {
      padding: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    orderHeader: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 12,
    },
    orderHeading: {
      flex: 1,
    },
    orderId: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: "700",
    },
    orderDate: {
      marginTop: 4,
      color: colors.secondary,
      fontSize: 13,
    },
    statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 20,
    },
    statusText: {
      fontSize: 12,
      fontWeight: "600",
    },
    divider: {
      height: 1,
      marginVertical: 14,
      backgroundColor: colors.border,
    },
    products: {
      gap: 14,
    },
    productRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    productImageContainer: {
      width: 72,
      height: 72,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 10,
      backgroundColor: colors.imageSurface,
    },
    productImage: {
      width: 64,
      height: 64,
    },
    productInfo: {
      flex: 1,
    },
    productName: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "600",
      lineHeight: 19,
    },
    variantRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      marginTop: 5,
    },
    productVariant: {
      flex: 1,
      color: colors.secondary,
      fontSize: 12,
    },
    productVariantValue: {
      color: colors.secondary,
      fontWeight: "600",
    },
    productQuantity: {
      color: colors.primary,
      fontSize: 12,
    },
    orderSummary: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    totalContainer: {
      flex: 1,
    },
    totalLabel: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "600",
    },
    totalPrice: {
      color: colors.accent,
      fontSize: 17,
      fontWeight: "700",
    },
  });
