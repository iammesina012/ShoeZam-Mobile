import { COLORS } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  // ---------- Product Image Section ----------
  productImageContainer: {
    width: "100%",
    height: 300,
    backgroundColor: COLORS.surface,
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
    backgroundColor: COLORS.background,
  },
  firstRow: {
    // Brand name + Wishlist button
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandName: {
    fontWeight: 600,
    color: COLORS.secondary,
  },
  productName: {
    fontSize: 24,
    fontWeight: 700,
  },
  productPrice: {
    fontSize: 20,
    fontWeight: 600,
    color: COLORS.accent,
    marginTop: 4,
  },
  // ----- Color -----
  productColor: {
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
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  missingColorOption: {
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  selectedColor: {
    borderWidth: 2,
    borderColor: COLORS.accent,
    backgroundColor: COLORS.background,
  },
  // ----- Size -----
  productSize: {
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
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  missingSizeOption: {
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  selectedSize: {
    borderWidth: 2,
    borderColor: COLORS.accent,
    backgroundColor: COLORS.background,
  },
  sizeText: {
    fontWeight: 600,
  },
  optionsError: {
    color: COLORS.accent,
    fontWeight: 500,
    marginTop: 10,
  },
  // ----- Description -----
  productDescription: {
    fontWeight: 600,
    marginTop: 16,
  },
  descriptionText: {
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
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  addToBagText: {
    fontSize: 16,
    fontWeight: 600,
    color: COLORS.background,
  },
  addToBagFooter: {
    backgroundColor: COLORS.background,
  },
  addToBagError: {
    color: COLORS.accent,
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
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  addedModal: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: COLORS.background,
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
    color: COLORS.primary,
  },
  viewBagButton: {
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  viewBagButtonText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: 600,
  },
  continueShoppingButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  continueShoppingText: {
    color: COLORS.primary,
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
    color: COLORS.secondary,
    fontSize: 15,
    textAlign: "center",
  },
});
