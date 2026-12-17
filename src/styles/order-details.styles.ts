import { COLORS } from "@/theme/colors";
import { StyleSheet } from "react-native";

const TIMELINE_DOT = 14;

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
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
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  sectionTitle: {
    marginBottom: 14,
    color: COLORS.primary,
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
    backgroundColor: COLORS.borderStrong,
  },
  timelineDotDone: {
    backgroundColor: COLORS.primary,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    minHeight: 20,
    backgroundColor: COLORS.borderStrong,
  },
  timelineLineDone: {
    backgroundColor: COLORS.primary,
  },
  timelineText: {
    flex: 1,
    paddingBottom: 16,
  },
  timelineLabel: {
    color: COLORS.secondary,
    fontSize: 14,
    fontWeight: "600",
  },
  timelineLabelDone: {
    color: COLORS.primary,
  },
  timelineDate: {
    marginTop: 2,
    color: COLORS.secondary,
    fontSize: 12,
  },
  cancelledNotice: {
    color: COLORS.accent,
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
    backgroundColor: COLORS.surface,
  },
  productImage: {
    width: 56,
    height: 56,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    color: COLORS.primary,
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
    color: COLORS.secondary,
    fontSize: 12,
  },
  productVariantValue: {
    color: COLORS.secondary,
    fontWeight: "600",
  },
  productPrice: {
    color: COLORS.accent,
    fontSize: 13,
    fontWeight: "600",
  },
  productQuantity: {
    color: COLORS.primary,
    fontSize: 12,
  },
  // ---------- Shipping ----------
  // the bar between the name and the phone number.
  addressSeparator: {
    color: COLORS.secondary,
    fontWeight: "400",
  },
  addressName: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  addressText: {
    marginTop: 4,
    color: COLORS.fieldValue,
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
    color: COLORS.secondary,
    fontSize: 14,
  },
  summaryValue: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  summaryDivider: {
    height: 1,
    marginVertical: 10,
    backgroundColor: COLORS.border,
  },
  totalLabel: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "700",
  },
  totalValue: {
    color: COLORS.accent,
    fontSize: 17,
    fontWeight: "700",
  },
  // ---------- Not found ----------
  notFound: {
    flex: 1,
  },
});
