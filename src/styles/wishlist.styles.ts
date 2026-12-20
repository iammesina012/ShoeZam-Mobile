import type { Colors } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    // ---------- Brand Carousel ----------
    brandScrollView: {
      flexGrow: 0,
      flexShrink: 0,
      marginTop: 14,
    },
    brandScrollContainer: {
      flexDirection: "row",
      paddingHorizontal: 20,
      gap: 8,
      alignItems: "center",
    },
    allCard: {
      height: 44,
      paddingHorizontal: 18,
      borderWidth: 1.5,
      borderColor: colors.primary,
      borderRadius: 24,
      justifyContent: "center",
      alignItems: "center",
    },
    allName: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.primary,
    },
    brandCard: {
      height: 44,
      paddingHorizontal: 18,
      borderWidth: 1.5,
      borderColor: colors.primary,
      borderRadius: 24,
      justifyContent: "center",
      alignItems: "center",
    },
    brandName: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.primary,
    },
    selectedBrand: {
      backgroundColor: colors.primary,
    },
    selectedBrandName: {
      color: colors.background,
    },
    // ---------- Product Catalog ----------
    productGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      marginTop: 16,
      paddingHorizontal: 20,
      rowGap: 20,
    },
    catalogWrapper: {
      flex: 1,
    },
  });
