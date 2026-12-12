import { Pressable, StyleSheet, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/theme/colors";
import type { ComponentProps } from "react";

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
  return (
    <Pressable
      accessibilityLabel={comingSoon ? `${label}, coming soon` : label}
      accessibilityRole="button"
      accessibilityState={{ disabled: comingSoon }}
      disabled={comingSoon}
      onPress={onPress}
      style={[styles.container, comingSoon && styles.comingSoonContainer]}
    >
      <Ionicons name={icon} size={22} color={COLORS.primary} />
      <Text style={styles.label}>{label}</Text>
      {comingSoon ? (
        <Text style={styles.comingSoonText}>Coming soon</Text>
      ) : (
        <Ionicons
          name="chevron-forward-outline"
          size={22}
          color={COLORS.secondary}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
    color: COLORS.primary,
  },
  comingSoonText: {
    fontSize: 12,
    color: COLORS.secondary,
  },
});
