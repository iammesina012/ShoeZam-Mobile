import type { Colors } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    // ---------- Hero Section ----------
    heroCard: {
      height: 180,
      justifyContent: "center",
      marginTop: 16,
      marginHorizontal: 20,
      paddingHorizontal: 20,
      borderRadius: 14,
      backgroundColor: "#D12A3E",
      overflow: "hidden",
    },
    // ---------- Uploaded banners ----------
    bannerPlaceholder: {
      height: 180,
      marginTop: 16,
      marginHorizontal: 20,
      borderRadius: 14,
      backgroundColor: colors.imageSurface,
    },
    carousel: {
      marginTop: 16,
    },
    bannerPage: {
      paddingHorizontal: 20,
    },
    // the same 2 to 1 shape as the recommended 1200 x 600 picture.
    banner: {
      aspectRatio: 2,
      borderRadius: 14,
      overflow: "hidden",
      backgroundColor: colors.imageSurface,
    },
    bannerImage: {
      width: "100%",
      height: "100%",
    },
    dots: {
      position: "absolute",
      bottom: 10,
      left: 0,
      right: 0,
      flexDirection: "row",
      justifyContent: "center",
      gap: 6,
    },
    dot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: "rgba(255, 255, 255, 0.55)",
      // an edge, so the dots show on a light picture too.
      borderWidth: 0.5,
      borderColor: "rgba(0, 0, 0, 0.35)",
    },
    dotActive: {
      width: 18,
      backgroundColor: colors.white,
    },
    // ----- Left Side -----
    leftSide: {
      alignItems: "flex-start",
      zIndex: 1,
    },
    heroLabel: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.white,
    },
    heroTitle: {
      fontSize: 16,
      fontWeight: "bold",
      color: colors.white,
      marginTop: 4,
    },
    heroButton: {
      backgroundColor: colors.black,
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: 24,
      marginTop: 12,
    },
    heroButtonText: {
      color: colors.white,
      fontSize: 12,
    },
    // ----- Right Side -----
    rightImage: {
      position: "absolute",
      width: 150,
      height: 220,
      right: 15,
      bottom: -20,
      transform: [{ rotate: "10deg" }, { scaleX: -1 }],
    },
    // ---------- Shop by Brand ----------
    brandSection: {
      marginTop: 16,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "bold",
      color: colors.primary,
      marginHorizontal: 20,
    },
    highlightText: {
      color: colors.accent,
    },
    brandScrollContainer: {
      marginTop: 14,
      paddingHorizontal: 20,
      gap: 12,
      alignItems: "center",
    },
    brandItem: {
      alignItems: "center",
    },
    brandCard: {
      width: 88,
      height: 60,
      backgroundColor: colors.imageSurface,
      borderRadius: 14,
      justifyContent: "center",
      alignItems: "center",
    },
    brandLogo: {
      width: 50,
      height: 32,
    },
    shopAllCardText: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.accent,
    },
    brandName: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.primary,
      marginTop: 6,
    },
    // ---------- Product Catalog ----------
    productCatalogSection: {
      marginTop: 16,
    },
    productGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      marginTop: 14,
      paddingHorizontal: 20,
      rowGap: 20,
    },
  });
