import { COLORS } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps, ComponentRef } from "react";
import { useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

type EmptyStateProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  iconSize?: number;
  title: string;
  message: string;
  // optional button under the message.
  actionLabel?: string;
  onAction?: () => void;
};

// Icon, title and message for screens with nothing to show.
// It is centered on the whole screen, not just the space under the header,
// so the space above and below it looks equal on a phone.
export default function EmptyState({
  icon,
  iconSize = 80,
  title,
  message,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { height: windowHeight } = useWindowDimensions();
  const containerRef = useRef<ComponentRef<typeof View>>(null);
  // extra space at the bottom that pushes the content up to the screen's middle.
  const [lift, setLift] = useState(0);

  function centerOnScreen() {
    containerRef.current?.measureInWindow((_x, y, _width, height) => {
      const areaCenter = y + height / 2;
      setLift(Math.max(0, Math.round((areaCenter - windowHeight / 2) * 2)));
    });
  }

  return (
    <View
      ref={containerRef}
      onLayout={centerOnScreen}
      style={[styles.container, { paddingBottom: lift }]}
    >
      <Ionicons name={icon} size={iconSize} color={COLORS.secondary} />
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.primary,
    marginTop: 16,
    textAlign: "center",
  },
  message: {
    fontSize: 14,
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 20,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: "600",
  },
});
