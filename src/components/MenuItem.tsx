import { Pressable, StyleSheet, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";

export type MenuItemProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress?: () => void;
  // shows a "Coming soon" tag and turns the item off.
  comingSoon?: boolean;
};

export default function MenuItem({
  icon,
  label,
  onPress,
  comingSoon = false,
}: MenuItemProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable
      accessibilityLabel={comingSoon ? `${label}, coming soon` : label}
      accessibilityRole="button"
      accessibilityState={{ disabled: comingSoon }}
      disabled={comingSoon}
      onPress={onPress}
      style={[styles.container, comingSoon && styles.comingSoonContainer]}
    >
      <Ionicons name={icon} size={22} color={colors.primary} />
      <Text style={styles.label}>{label}</Text>
      {comingSoon ? (
        <Text style={styles.comingSoonText}>Coming soon</Text>
      ) : (
        <Ionicons
          name="chevron-forward-outline"
          size={22}
          color={colors.secondary}
        />
      )}
    </Pressable>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 16,
      gap: 12,
    },
    comingSoonContainer: {
      opacity: 0.55,
    },
    label: {
      flex: 1,
      fontSize: 14,
      fontWeight: "normal",
      color: colors.primary,
    },
    comingSoonText: {
      fontSize: 12,
      color: colors.secondary,
    },
  });
