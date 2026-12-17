import { COLORS } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 12,
  },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 4,
  },
  totalText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "600",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: COLORS.accent,
  },
  addButtonText: {
    color: COLORS.background,
    fontSize: 15,
    fontWeight: "600",
  },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  // the grey box around a thumbnail. The padding keeps the shoe off the edges.
  productImageBox: {
    width: 64,
    height: 64,
    padding: 8,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  // a brand without a logo shows its first letter in the thumbnail box.
  brandLogoBox: {
    alignItems: "center",
    justifyContent: "center",
  },
  brandInitial: {
    color: COLORS.fieldValue,
    fontSize: 22,
    fontWeight: "700",
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "600",
  },
  productMeta: {
    marginTop: 2,
    color: COLORS.secondary,
    fontSize: 13,
  },
  hiddenBadge: {
    alignSelf: "flex-start",
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
  },
  hiddenBadgeText: {
    color: COLORS.fieldValue,
    fontSize: 11,
    fontWeight: "600",
  },
});

// the add and edit product form.
export const formStyles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 18,
  },
  label: {
    marginBottom: 8,
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.primary,
    fontSize: 15,
  },
  inputError: {
    borderColor: COLORS.accent,
  },
  multiline: {
    minHeight: 96,
    textAlignVertical: "top",
  },
  hint: {
    marginTop: 6,
    color: COLORS.secondary,
    fontSize: 12,
  },
  errorText: {
    marginTop: 6,
    color: COLORS.accent,
    fontSize: 13,
  },
  brandRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  brandChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  brandChipSelected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accent,
  },
  brandChipText: {
    color: COLORS.primary,
    fontSize: 14,
  },
  brandChipTextSelected: {
    color: COLORS.background,
    fontWeight: "600",
  },
  // the dashed box that opens the photo library, with the chosen picture inside it.
  uploadBox: {
    height: 170,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surface,
    overflow: "hidden",
  },
  uploadBoxError: {
    borderColor: COLORS.accent,
  },
  uploadPicture: {
    width: "100%",
    height: "100%",
  },
  uploadText: {
    color: COLORS.fieldValue,
    fontSize: 14,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  switchText: {
    flex: 1,
  },
  saveButton: {
    alignItems: "center",
    paddingVertical: 15,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
  },
  deleteButton: {
    alignItems: "center",
    paddingVertical: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  saveButtonText: {
    color: COLORS.background,
    fontSize: 16,
    fontWeight: "700",
  },
  deleteButtonText: {
    color: COLORS.accent,
    fontSize: 16,
    fontWeight: "700",
  },
  disabled: {
    opacity: 0.6,
  },
});

// the orders list and the order screen.
export const orderStyles = StyleSheet.create({
  card: {
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  cardLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  orderNumber: {
    flexShrink: 1,
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "600",
  },
  heading: {
    gap: 2,
  },
  detail: {
    color: COLORS.secondary,
    fontSize: 13,
  },
  items: {
    gap: 2,
  },
  item: {
    flexDirection: "row",
    gap: 12,
  },
  itemName: {
    flex: 1,
    color: COLORS.secondary,
    fontSize: 13,
  },
  quantity: {
    flexShrink: 0,
    color: COLORS.primary,
    fontSize: 13,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
  },
  customerName: {
    flex: 1,
    color: COLORS.primary,
    fontSize: 14,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  total: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "700",
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: "700",
  },
  infoCard: {
    gap: 8,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  // the bar between the name and the phone number.
  separator: {
    color: COLORS.secondary,
    fontWeight: "400",
  },
  infoValue: {
    flexShrink: 1,
    color: COLORS.primary,
    fontSize: 14,
    textAlign: "right",
  },
  statusOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  statusOption: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  statusOptionSelected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accent,
  },
  statusOptionText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  statusOptionTextSelected: {
    color: COLORS.background,
  },
  infoText: {
    color: COLORS.secondary,
    fontSize: 14,
    lineHeight: 20,
  },
  infoStrong: {
    color: COLORS.primary,
    fontWeight: "600",
  },
});

// the overview cards on the dashboard.
export const dashboardStyles = StyleSheet.create({
  title: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: "700",
  },
  cards: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  card: {
    flexBasis: "45%",
    flexGrow: 1,
    padding: 14,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
  },
  cardValue: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: "700",
  },
  cardLabel: {
    marginTop: 4,
    color: COLORS.secondary,
    fontSize: 13,
  },
});
