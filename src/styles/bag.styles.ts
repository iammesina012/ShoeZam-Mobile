import { StyleSheet } from "react-native";
import type { Colors } from "@/theme/colors";

export const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    // ---------- Empty State ----------
    // ---------- Product Card ----------
    productContainer: {
      flexDirection: "row",
      minHeight: 100,
      padding: 16,
      gap: 12,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      alignItems: "center",
    },
    productImageContainer: {
      width: 100,
      height: 100,
      borderRadius: 14,
      paddingHorizontal: 8,
      backgroundColor: colors.imageSurface,
    },
    productImage: {
      width: "100%",
      height: "100%",
    },
    // ---------- Product Details ----------
    productDetails: {
      flex: 1,
      flexDirection: "column",
    },
    productName: {
      fontWeight: "bold",
      color: colors.primary,
    },
    productBrand: {
      fontWeight: "normal",
      color: colors.secondary,
    },
    // ---------- Bottom Row ----------
    productBottomRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 16,
    },
    productPrice: {
      fontSize: 14,
      fontWeight: "bold",
      color: colors.accent,
      flexShrink: 1,
    },
    quantityControls: {
      flexDirection: "row",
      alignItems: "center",
      padding: 6,
      backgroundColor: colors.surface,
      borderRadius: 14,
      gap: 10,
    },
    quantityButton: {
      width: 16,
      height: 16,
      alignItems: "center",
      justifyContent: "center",
    },
    quantityText: {
      fontSize: 14,
      fontWeight: "normal",
      color: colors.primary,
    },
    // Swipeable Card
    deleteAction: {
      backgroundColor: colors.accent,
      justifyContent: "center",
      alignItems: "center",
      width: 100,
      gap: 4,
    },
    deleteText: {
      color: colors.white,
      fontSize: 12,
      fontWeight: "600",
    },
    // ---------- Summary ----------
    summary: {
      backgroundColor: colors.background,
      marginTop: 14,
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 16,
      borderTopWidth: 1,
      borderTopColor: colors.borderStrong,
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 4,
    },
    totalRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    totalLabel: {
      fontSize: 14,
      fontWeight: "bold",
      color: colors.primary,
    },

    totalPrice: {
      fontSize: 18,
      color: colors.accent,
    },

    bagError: {
      color: colors.accent,
      fontSize: 13,
      lineHeight: 18,
      textAlign: "center",
      marginBottom: 12,
    },
    checkoutButton: {
      backgroundColor: colors.accent,
      borderRadius: 4,
      marginTop: 16,
      paddingVertical: 12,
      alignItems: "center",
      justifyContent: "center",
    },

    checkoutButtonText: {
      color: colors.white,
      fontSize: 14,
      fontWeight: "500",
    },
  });
