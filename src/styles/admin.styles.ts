import type { Colors } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    listContent: {
      // fills the screen, so an empty state can sit in the middle.
      flexGrow: 1,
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
      color: colors.primary,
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
      backgroundColor: colors.accent,
    },
    addButtonDisabled: {
      opacity: 0.5,
    },
    addButtonText: {
      color: colors.white,
      fontSize: 15,
      fontWeight: "600",
    },
    bannerCard: {
      gap: 8,
    },
    bannerPreview: {
      width: "100%",
      aspectRatio: 2,
      borderRadius: 14,
      backgroundColor: colors.imageSurface,
    },
    bannerCaption: {
      color: colors.secondary,
      fontSize: 13,
    },
    productRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 12,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    // the grey box around a thumbnail. The padding keeps the shoe off the edges.
    productImageBox: {
      width: 64,
      height: 64,
      padding: 8,
      borderRadius: 10,
      backgroundColor: colors.imageSurface,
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
      color: colors.fieldValue,
      fontSize: 22,
      fontWeight: "700",
    },
    productInfo: {
      flex: 1,
    },
    productName: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: "600",
    },
    productMeta: {
      marginTop: 2,
      color: colors.secondary,
      fontSize: 13,
    },
    hiddenBadge: {
      alignSelf: "flex-start",
      marginTop: 6,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 10,
      backgroundColor: colors.surface,
    },
    hiddenBadgeText: {
      color: colors.fieldValue,
      fontSize: 11,
      fontWeight: "600",
    },
  });

// the add and edit product form.
export const createFormStyles = (colors: Colors) =>
  StyleSheet.create({
    content: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 32,
      gap: 18,
    },
    label: {
      marginBottom: 8,
      color: colors.primary,
      fontSize: 14,
      fontWeight: "600",
    },
    input: {
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      color: colors.primary,
      fontSize: 15,
    },
    inputError: {
      borderColor: colors.accent,
    },
    multiline: {
      minHeight: 96,
      textAlignVertical: "top",
    },
    hint: {
      marginTop: 6,
      color: colors.secondary,
      fontSize: 12,
    },
    errorText: {
      marginTop: 6,
      color: colors.accent,
      fontSize: 13,
    },
    colorPictureRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
    },
    colorPictureItem: {
      width: 96,
      alignItems: "center",
      gap: 4,
    },
    colorPictureBox: {
      width: 96,
      height: 96,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 12,
      borderWidth: 1.5,
      borderStyle: "dashed",
      borderColor: colors.borderStrong,
      overflow: "hidden",
    },
    colorPictureName: {
      color: colors.primary,
      fontSize: 13,
    },
    colorPictureRemove: {
      color: colors.accent,
      fontSize: 12,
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
      borderColor: colors.border,
    },
    brandChipSelected: {
      borderColor: colors.accent,
      backgroundColor: colors.accent,
    },
    brandChipText: {
      color: colors.primary,
      fontSize: 14,
    },
    brandChipTextSelected: {
      color: colors.white,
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
      borderColor: colors.borderStrong,
      backgroundColor: colors.imageSurface,
      overflow: "hidden",
    },
    bannerUploadBox: {
      height: undefined,
      aspectRatio: 2,
    },
    uploadBoxError: {
      borderColor: colors.accent,
    },
    uploadPicture: {
      width: "100%",
      height: "100%",
    },
    uploadText: {
      color: colors.fieldValue,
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
      backgroundColor: colors.accent,
    },
    deleteButton: {
      alignItems: "center",
      paddingVertical: 15,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.accent,
    },
    saveButtonText: {
      color: colors.white,
      fontSize: 16,
      fontWeight: "700",
    },
    deleteButtonText: {
      color: colors.accent,
      fontSize: 16,
      fontWeight: "700",
    },
    disabled: {
      opacity: 0.6,
    },
  });

// the orders list and the order screen.
export const createOrderStyles = (colors: Colors) =>
  StyleSheet.create({
    card: {
      gap: 10,
      padding: 14,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    cardLine: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    orderNumber: {
      flexShrink: 1,
      color: colors.primary,
      fontSize: 15,
      fontWeight: "600",
    },
    heading: {
      gap: 2,
    },
    detail: {
      color: colors.secondary,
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
      color: colors.secondary,
      fontSize: 13,
    },
    quantity: {
      flexShrink: 0,
      color: colors.primary,
      fontSize: 13,
    },
    divider: {
      height: 1,
      backgroundColor: colors.divider,
    },
    customerName: {
      flex: 1,
      color: colors.primary,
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
      color: colors.accent,
      fontSize: 15,
      fontWeight: "700",
    },
    section: {
      gap: 8,
    },
    sectionTitle: {
      color: colors.primary,
      fontSize: 20,
      fontWeight: "700",
    },
    infoCard: {
      gap: 8,
      padding: 14,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    // the bar between the name and the phone number.
    separator: {
      color: colors.secondary,
      fontWeight: "400",
    },
    infoValue: {
      flexShrink: 1,
      color: colors.primary,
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
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    statusOptionSelected: {
      borderColor: colors.accent,
      backgroundColor: colors.accent,
    },
    statusOptionText: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "600",
    },
    statusOptionTextSelected: {
      color: colors.white,
    },
    infoText: {
      color: colors.secondary,
      fontSize: 14,
      lineHeight: 20,
    },
    infoStrong: {
      color: colors.primary,
      fontWeight: "600",
    },
  });

// the overview cards on the dashboard.
export const createDashboardStyles = (colors: Colors) =>
  StyleSheet.create({
    title: {
      color: colors.primary,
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
      backgroundColor: colors.surface,
    },
    cardValue: {
      color: colors.primary,
      fontSize: 20,
      fontWeight: "700",
    },
    cardLabel: {
      marginTop: 4,
      color: colors.secondary,
      fontSize: 13,
    },
  });
