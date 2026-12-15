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
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
  },
  addButtonText: {
    color: COLORS.background,
    fontSize: 16,
    fontWeight: "700",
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
  productImage: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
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
  picture: {
    width: 140,
    height: 140,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
  },
  pictureButton: {
    alignSelf: "flex-start",
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  pictureButtonText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  colorNameInput: {
    flex: 1,
  },
  colorHexInput: {
    width: 100,
  },
  textButton: {
    alignSelf: "flex-start",
    paddingVertical: 6,
  },
  textButtonText: {
    color: COLORS.accent,
    fontSize: 14,
    fontWeight: "600",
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
