import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState, type ReactNode } from "react";
import {
  Animated,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";

type BottomSheetProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

// A sheet that slides up from the bottom over a dimmed background.
// Render it only while it should be open.
export default function BottomSheet({
  title,
  onClose,
  children,
}: BottomSheetProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [translateY] = useState(() => new Animated.Value(1000));

  useEffect(() => {
    // animate only the sheet, not the dimmed background.
    Animated.spring(translateY, {
      toValue: 0,
      damping: 24,
      stiffness: 200,
      useNativeDriver: true,
    }).start();
  }, [translateY]);

  return (
    <Modal
      visible
      transparent
      // keep the backdrop still while the sheet has its own animation.
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity
              accessibilityLabel={`Close ${title.toLowerCase()}`}
              accessibilityRole="button"
              style={styles.closeButton}
              onPress={onClose}
            >
              <Ionicons name="close" size={24} color={colors.primary} />
            </TouchableOpacity>
          </View>
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    modalOverlay: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: colors.overlay,
    },
    sheet: {
      maxHeight: "85%",
      backgroundColor: colors.popup,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingTop: 8,
      paddingBottom: 24,
    },
    header: {
      position: "relative",
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    title: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.primary,
      textAlign: "center",
    },
    closeButton: {
      position: "absolute",
      right: 20,
      width: 40,
      height: 40,
      alignItems: "center",
      justifyContent: "center",
    },
  });
