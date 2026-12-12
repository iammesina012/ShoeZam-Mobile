import { COLORS } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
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
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  allName: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.primary,
  },
  brandCard: {
    height: 44,
    paddingHorizontal: 18,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  brandName: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.primary,
  },
  selectedBrand: {
    backgroundColor: COLORS.primary,
  },
  selectedBrandName: {
    color: COLORS.background,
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
  // ---------- Empty State ----------
});
