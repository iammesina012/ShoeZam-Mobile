import { COLORS } from "@/theme/colors";
import { formatCurrency } from "@/utils/money";
import type { ProductCardProps } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

export default function ProductCard({
  product,
  isInWishlist,
  onToggleWishlist,
  onPress,
}: ProductCardProps) {
  return (
    <Pressable
      accessibilityLabel={`${product.name}, ${formatCurrency(product.price)}`}
      // a link, not a button: the card opens the product page, and the wishlist
      // heart inside it is the real button (a button can't contain a button on web).
      accessibilityRole="link"
      style={styles.productCard}
      onPress={onPress}
    >
      <View style={styles.productImageContainer}>
        <Image
          source={product.image}
          style={styles.productImage}
          resizeMode="contain"
        />
      </View>

      <Text style={styles.productName} numberOfLines={2}>
        {product.name}
      </Text>

      <View style={styles.productBottomRow}>
        <Text style={styles.productPrice}>
          {formatCurrency(product.price)}
        </Text>

        <Pressable
          accessibilityLabel={
            isInWishlist ? "Remove from wishlist" : "Add to wishlist"
          }
          accessibilityRole="button"
          accessibilityState={{ selected: isInWishlist }}
          hitSlop={6}
          onPress={() => onToggleWishlist(product.id)}
          style={styles.wishlistButton}
        >
          <Ionicons
            name={isInWishlist ? "heart" : "heart-outline"}
            size={18}
            color={isInWishlist ? COLORS.accent : COLORS.primary}
          />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  productCard: {
    // keeps the image and product details together as one card.
    width: "48%",
    padding: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
  },
  productImageContainer: {
    width: "100%",
    height: 150,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  productName: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.primary,
    marginTop: 8,
    minHeight: 38,
  },
  productBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.accent,
  },
  wishlistButton: {
    width: 32,
    height: 32,
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});
