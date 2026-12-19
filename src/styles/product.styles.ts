import type { Colors } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.imageSurface,
    },
    // ---------- Product Image Section ----------
    productImageContainer: {
      width: "100%",
      height: 300,
      backgroundColor: colors.imageSurface,
      alignItems: "center",
      justifyContent: "center",
    },
    productImage: {
      width: "90%",
      height: "90%",
    },
    // ---------- Product Details Section ----------
    productDetailsSection: {
      flex: 1,
      padding: 20,
      backgroundColor: colors.background,
    },
    firstRow: {
      // Brand name + Wishlist button
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    brandName: {
      fontWeight: 600,
      color: colors.secondary,
    },
    productName: {
      color: colors.primary,
      fontSize: 24,
      fontWeight: 700,
    },
    productPrice: {
      fontSize: 20,
      fontWeight: 600,
      color: colors.accent,
      marginTop: 4,
    },
    // ----- Color -----
    productColor: {
      color: colors.primary,
      fontWeight: 600,
      marginTop: 16,
    },
    colorContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      marginTop: 12,
      gap: 8,
    },
    colorOption: {
      minWidth: 60,
      height: 40,
      paddingHorizontal: 16,
      borderRadius: 12,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    missingColorOption: {
      borderWidth: 1,
      borderColor: colors.accent,
    },
    selectedColor: {
      borderWidth: 2,
      borderColor: colors.accent,
      backgroundColor: colors.background,
    },
    // ----- Size -----
    productSize: {
      color: colors.primary,
      fontWeight: 600,
      marginTop: 16,
    },
    sizeContainer: {
      flexDirection: "row",
      marginTop: 12,
      gap: 8,
    },
    sizeOption: {
      width: 60,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    missingSizeOption: {
      borderWidth: 1,
      borderColor: colors.accent,
    },
    selectedSize: {
      borderWidth: 2,
      borderColor: colors.accent,
      backgroundColor: colors.background,
    },
    sizeText: {
      color: colors.primary,
      fontWeight: 600,
    },
    optionsError: {
      color: colors.accent,
      fontWeight: 500,
      marginTop: 10,
    },
    // ----- Description -----
    productDescription: {
      color: colors.primary,
      fontWeight: 600,
      marginTop: 16,
    },
    descriptionText: {
      color: colors.primary,
      // a normal weight: the very thin one (100) was cut off at the right edge on Android.
      fontWeight: 400,
      lineHeight: 22,
      textAlign: "justify",
      marginTop: 12,
    },
    // ---------- Add to Bag button ----------
    addToBagButton: {
      height: 56,
      flexDirection: "row",
      marginHorizontal: 20,
      marginTop: 10,
      borderRadius: 12,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    addToBagText: {
      fontSize: 16,
      fontWeight: 600,
      color: colors.white,
    },
    addToBagFooter: {
      backgroundColor: colors.background,
    },
    addToBagError: {
      color: colors.accent,
      fontSize: 13,
      lineHeight: 18,
      textAlign: "center",
      marginHorizontal: 20,
      marginTop: 10,
    },
    // ---------- Add to Bag Confirmation Modal ----------
    addedModalOverlay: {
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: colors.overlay,
      justifyContent: "center",
      alignItems: "center",
      padding: 20,
    },
    addedModal: {
      width: "100%",
      maxWidth: 400,
      backgroundColor: colors.popup,
      borderRadius: 20,
      padding: 20,
      elevation: 8,
    },
    addedModalHeading: {
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginBottom: 20,
      paddingTop: 4,
    },
    addedModalTitle: {
      fontSize: 20,
      fontWeight: 700,
      color: colors.primary,
    },
    viewBagButton: {
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    viewBagButtonText: {
      color: colors.white,
      fontSize: 14,
      fontWeight: 600,
    },
    continueShoppingButton: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 10,
    },
    continueShoppingText: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: 600,
    },
    notFound: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 24,
    },
    notFoundText: {
      color: colors.secondary,
      fontSize: 15,
      textAlign: "center",
    },
  });
