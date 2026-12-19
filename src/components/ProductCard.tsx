import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";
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
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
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
            color={isInWishlist ? colors.accent : colors.primary}
          />
        </Pressable>
      </View>
    </Pressable>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    productCard: {
      // keeps the image and product details together as one card.
      width: "48%",
      padding: 10,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
    },
    productImageContainer: {
      width: "100%",
      height: 150,
      backgroundColor: colors.imageSurface,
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
      color: colors.primary,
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
      color: colors.accent,
    },
    wishlistButton: {
      width: 32,
      height: 32,
      backgroundColor: colors.surface,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
    },
  });
