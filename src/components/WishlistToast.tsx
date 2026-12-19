import { useWishlist } from "@/context/WishlistContext";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

export default function WishlistToast() {
  const { toastMessage, toastIsError } = useWishlist();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  if (!toastMessage) return null;

  return (
    <View pointerEvents="none" style={styles.toast}>
      <Ionicons
        name={toastIsError ? "alert-circle" : "checkmark-circle"}
        size={20}
        color={colors.background}
      />
      <Text style={styles.toastText}>{toastMessage}</Text>
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    toast: {
      position: "absolute",
      bottom: 100,
      alignSelf: "center",
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      backgroundColor: colors.primary,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 24,
      zIndex: 1,
      elevation: 4,
    },
    toastText: {
      color: colors.background,
      fontWeight: 600,
    },
  });
