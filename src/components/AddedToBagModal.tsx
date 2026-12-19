import { createStyles } from "@/styles/product.styles";
import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, Text, TouchableOpacity, View } from "react-native";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";

type AddedToBagModalProps = {
  visible: boolean;
  onViewBag: () => void;
  onContinueShopping: () => void;
};

// Confirms a shoe was added, with a shortcut to the bag.
export default function AddedToBagModal({
  visible,
  onViewBag,
  onContinueShopping,
}: AddedToBagModalProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onContinueShopping}
    >
      <View style={styles.addedModalOverlay}>
        <View style={styles.addedModal}>
          <View style={styles.addedModalHeading}>
            <Ionicons name="checkmark-circle" size={40} color={colors.accent} />
            <Text style={styles.addedModalTitle}>Added to bag</Text>
          </View>

          <TouchableOpacity style={styles.viewBagButton} onPress={onViewBag}>
            <Text style={styles.viewBagButtonText}>View Bag</Text>
          </TouchableOpacity>
          <Pressable
            accessibilityRole="button"
            onPress={onContinueShopping}
            style={styles.continueShoppingButton}
          >
            <Text style={styles.continueShoppingText}>Continue Shopping</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
