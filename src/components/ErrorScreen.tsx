import { Pressable, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";

type ErrorScreenProps = {
  title: string;
  message: string | null;
  // optional retry button.
  actionLabel?: string;
  onAction?: () => void;
};

// Full-screen message for problems that stop the app from continuing.
export default function ErrorScreen({
  title,
  message,
  actionLabel,
  onAction,
}: ErrorScreenProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={styles.button}
        >
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </SafeAreaView>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
      backgroundColor: colors.background,
    },
    title: {
      color: colors.primary,
      fontSize: 20,
      fontWeight: "700",
      textAlign: "center",
    },
    message: {
      marginTop: 10,
      color: colors.fieldValue,
      fontSize: 14,
      lineHeight: 21,
      textAlign: "center",
    },
    button: {
      minHeight: 48,
      justifyContent: "center",
      marginTop: 20,
      paddingHorizontal: 24,
      borderRadius: 12,
      backgroundColor: colors.accent,
    },
    buttonText: {
      color: colors.white,
      fontSize: 15,
      fontWeight: "600",
    },
  });
