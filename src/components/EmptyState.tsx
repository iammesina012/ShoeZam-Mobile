import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";

type EmptyStateProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  iconSize?: number;
  title: string;
  message: string;
  // optional button under the message.
  actionLabel?: string;
  onAction?: () => void;
};

// Centered icon, title and message for screens with nothing to show.
export default function EmptyState({
  icon,
  iconSize = 80,
  title,
  message,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={iconSize} color={colors.secondary} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={styles.button}
        >
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 20,
      // lifts the content a little, because the header above takes more room than the bottom.
      paddingBottom: 40,
    },
    title: {
      fontSize: 20,
      fontWeight: "bold",
      color: colors.primary,
      marginTop: 16,
      textAlign: "center",
    },
    message: {
      fontSize: 14,
      color: colors.secondary,
      textAlign: "center",
      marginTop: 6,
      lineHeight: 20,
    },
    button: {
      backgroundColor: colors.primary,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 24,
      marginTop: 20,
      alignItems: "center",
      justifyContent: "center",
    },
    buttonText: {
      color: colors.background,
      fontSize: 14,
      fontWeight: "600",
    },
  });
