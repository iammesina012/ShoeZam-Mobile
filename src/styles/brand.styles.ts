import type { Colors } from "@/theme/colors";
import { StyleSheet } from "react-native";

export const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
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
