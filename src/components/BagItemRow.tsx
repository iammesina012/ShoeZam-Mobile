import { createStyles } from "@/styles/bag.styles";
import type { BagItem } from "@/types";
import type { BagLine } from "@/utils/bag";
import { formatCurrency } from "@/utils/money";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, Pressable, Text, TouchableOpacity, View } from "react-native";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import { getColorImage } from "@/utils/productImage";

type BagItemRowProps = {
  line: BagLine;
  onIncrease: (item: BagItem) => void;
  onDecrease: (item: BagItem) => void;
  // asks the screen to confirm removing this item.
  onRequestRemove: (item: BagItem) => void;
};

// One shoe in the bag. Swipe left to delete it.
export default function BagItemRow({
  line,
  onIncrease,
  onDecrease,
  onRequestRemove,
}: BagItemRowProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { item, product, lineTotal } = line;

  return (
    <ReanimatedSwipeable
      containerStyle={{
        //style for both container and delete action
        marginTop: 16,
        marginHorizontal: 20,
        borderRadius: 14,
      }}
      overshootRight={false} // prevents the card from stretching beyond the delete action
      renderRightActions={() => (
        // tells what to display on the right side when swiped to the left
        <Pressable
          accessibilityLabel={`Delete ${product.name} from bag`}
          accessibilityRole="button"
          style={styles.deleteAction}
          onPress={() => onRequestRemove(item)}
        >
          <Ionicons name="trash-outline" size={22} color={colors.white} />
          <Text style={styles.deleteText}>Delete</Text>
        </Pressable>
      )}
    >
      <Pressable
        style={styles.productContainer}
        onPress={() => router.push(`/product/${item.productId}`)}
      >
        <View style={styles.productImageContainer}>
          <Image
            source={getColorImage(product, item.color)}
            style={styles.productImage}
            resizeMode="contain"
          />
        </View>

        {/* Product Details */}
        <View style={styles.productDetails}>
          <Text style={styles.productName} numberOfLines={3}>
            {product.name}
          </Text>
          <Text style={styles.productBrand}>
            Color: {item.color} · Size: {item.size}
          </Text>

          {/* Bottom Row */}
          <View style={styles.productBottomRow}>
            <Text style={styles.productPrice}>{formatCurrency(lineTotal)}</Text>

            {/* Quantity Controls */}
            <View style={styles.quantityControls}>
              <TouchableOpacity
                accessibilityLabel="Decrease quantity"
                accessibilityRole="button"
                hitSlop={8}
                style={styles.quantityButton}
                onPress={() =>
                  // the last one left asks before removing the item.
                  item.quantity > 1 ? onDecrease(item) : onRequestRemove(item)
                }
              >
                <Ionicons
                  name="remove-outline"
                  size={16}
                  color={colors.primary}
                />
              </TouchableOpacity>

              <Text style={styles.quantityText}>{item.quantity}</Text>

              <TouchableOpacity
                accessibilityLabel="Increase quantity"
                accessibilityRole="button"
                hitSlop={8}
                style={styles.quantityButton}
                onPress={() => onIncrease(item)}
              >
                <Ionicons name="add-outline" size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Pressable>
    </ReanimatedSwipeable>
  );
}
