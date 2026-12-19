import type { Colors } from "@/theme/colors";
import { StyleSheet } from "react-native";

const TIMELINE_DOT = 14;

export const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 32,
      gap: 16,
    },
    section: {
      padding: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    sectionTitle: {
      marginBottom: 14,
      color: colors.primary,
      fontSize: 16,
      fontWeight: "700",
    },
    // ---------- Order status timeline ----------
    timelineRow: {
      flexDirection: "row",
      gap: 12,
    },
    timelineTrack: {
      alignItems: "center",
      width: TIMELINE_DOT,
    },
    timelineDot: {
      width: TIMELINE_DOT,
      height: TIMELINE_DOT,
      borderRadius: TIMELINE_DOT / 2,
      backgroundColor: colors.borderStrong,
    },
    timelineDotDone: {
      backgroundColor: colors.primary,
    },
    timelineLine: {
      flex: 1,
      width: 2,
      minHeight: 20,
      backgroundColor: colors.borderStrong,
    },
    timelineLineDone: {
      backgroundColor: colors.primary,
    },
    timelineText: {
      flex: 1,
      paddingBottom: 16,
    },
    timelineLabel: {
      color: colors.secondary,
      fontSize: 14,
      fontWeight: "600",
    },
    timelineLabelDone: {
      color: colors.primary,
    },
    timelineDate: {
      marginTop: 2,
      color: colors.secondary,
      fontSize: 12,
    },
    cancelledNotice: {
      color: colors.accent,
      fontSize: 14,
      fontWeight: "600",
    },
    // ---------- Products ----------
    productList: {
      gap: 14,
    },
    productRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    productImageContainer: {
      width: 64,
      height: 64,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 10,
      backgroundColor: colors.imageSurface,
    },
    productImage: {
      width: 56,
      height: 56,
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
      marginTop: 3,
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
    productPrice: {
      color: colors.accent,
      fontSize: 13,
      fontWeight: "600",
    },
    productQuantity: {
      color: colors.primary,
      fontSize: 12,
    },
    // ---------- Shipping ----------
    // the bar between the name and the phone number.
    addressSeparator: {
      color: colors.secondary,
      fontWeight: "400",
    },
    addressName: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "600",
    },
    addressText: {
      marginTop: 4,
      color: colors.secondary,
      fontSize: 14,
      lineHeight: 20,
    },
    // ---------- Payment summary ----------
    summaryRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingVertical: 4,
    },
    summaryLabel: {
      color: colors.secondary,
      fontSize: 14,
    },
    summaryValue: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "600",
    },
    summaryDivider: {
      height: 1,
      marginVertical: 10,
      backgroundColor: colors.border,
    },
    totalLabel: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: "700",
    },
    totalValue: {
      color: colors.accent,
      fontSize: 17,
      fontWeight: "700",
    },
    // ---------- Not found ----------
    notFound: {
      flex: 1,
    },
  });
