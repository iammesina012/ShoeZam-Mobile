import { useWishlist } from "@/context/WishlistContext";
import { COLORS } from "@/theme/colors";
import type { HeaderProps } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Header({
  title,
  centerTitle,
  backIconSize = 24,
  showNotification,
  showBag,
  showLogo,
  search,
  showBack,
  onBackPress,
  backgroundColor = "transparent",
}: HeaderProps) {
  // the bottom message is shared by the whole app (it lives in the root layout).
  const { showWishlistToast } = useWishlist();

  return (
    <View style={[styles.header, { backgroundColor }]}>
      {/* use the screen's custom destination when it provides one. */}
      {showBack && (
        <TouchableOpacity
          accessibilityLabel="Go back"
          accessibilityRole="button"
          style={styles.headerButton}
          onPress={onBackPress ?? (() => router.back())}
        >
          <Ionicons
            name="arrow-back-outline"
            size={backIconSize}
            color={COLORS.primary}
          />
        </TouchableOpacity>
      )}

      {search ? (
        <View style={styles.search}>{search}</View>
      ) : showLogo ? (
        <Image
          source={require("@/assets/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        ></Image>
      ) : (
        <Text style={[styles.title, centerTitle && styles.centerTitle]}>
          {title}
        </Text>
      )}

      {showBag && (
        <TouchableOpacity
          accessibilityLabel="Open shopping bag"
          accessibilityRole="button"
          style={styles.headerButton}
          onPress={() => router.push("/tabs/bag")}
        >
          <Ionicons name="bag-outline" size={24} color={COLORS.accent} />
        </TouchableOpacity>
      )}

      {showNotification && (
        <TouchableOpacity
          accessibilityLabel="Notifications"
          accessibilityRole="button"
          style={styles.headerButton}
          onPress={() => showWishlistToast("Notifications are coming soon.")}
        >
          <Ionicons
            name="notifications-outline"
            size={24}
            color={COLORS.accent}
          />
        </TouchableOpacity>
      )}

      {centerTitle && showBack && !showBag && !showNotification && (
        <View style={styles.headerButton} />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  headerButton: {
    // gives header icons a consistent, easy-to-tap area.
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 150,
    height: 32,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.primary,
  },
  centerTitle: {
    flex: 1,
    textAlign: "center",
  },
  search: {
    flex: 1,
    marginHorizontal: 8,
  },
});
