import { useNotifications } from "@/context/NotificationContext";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";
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
  const { unreadCount } = useNotifications();
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);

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
            color={colors.primary}
          />
        </TouchableOpacity>
      )}

      {search ? (
        <View style={styles.search}>{search}</View>
      ) : showLogo ? (
        <Image
          source={
            isDark
              ? require("@/assets/logo-dark.png")
              : require("@/assets/logo.png")
          }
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
          // goes back to the Bag tab; push would stack another copy of the tabs.
          onPress={() => router.dismissTo("/tabs/bag")}
        >
          <Ionicons name="bag-outline" size={24} color={colors.accent} />
        </TouchableOpacity>
      )}

      {showNotification && (
        <TouchableOpacity
          accessibilityLabel={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
          accessibilityRole="button"
          style={styles.headerButton}
          onPress={() => router.push("/notifications")}
        >
          <Ionicons
            name="notifications-outline"
            size={24}
            color={colors.accent}
          />
          {unreadCount > 0 && <View style={styles.unreadDot} />}
        </TouchableOpacity>
      )}

      {centerTitle && showBack && !showBag && !showNotification && (
        <View style={styles.headerButton} />
      )}
    </View>
  );
}
const createStyles = (colors: Colors) =>
  StyleSheet.create({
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
    // the red dot on the bell when there is something unread.
    unreadDot: {
      position: "absolute",
      top: 8,
      right: 8,
      width: 10,
      height: 10,
      borderRadius: 5,
      borderWidth: 2,
      borderColor: colors.background,
      backgroundColor: colors.accent,
    },
    logo: {
      width: 150,
      height: 32,
    },
    title: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.primary,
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
