import AddedToBagModal from "@/components/AddedToBagModal";
import ColorPicker from "@/components/ColorPicker";
import ExpandableText from "@/components/ExpandableText";
import Header from "@/components/Header";
import SizePicker from "@/components/SizePicker";
import { formatCurrency } from "@/utils/money";
import { useWishlist } from "@/context/WishlistContext";
import { useBag } from "@/context/BagContext";
import { useProducts } from "@/context/ProductsContext";
import { createStyles } from "@/styles/product.styles";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { getColorImage } from "@/utils/productImage";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

export default function ProductDetails() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  // Context and route values
  const { addToBag } = useBag();
  const { products } = useProducts();
  const { wishlistIds, toggleWishlist, showWishlistToast } = useWishlist();
  const { id } = useLocalSearchParams<{ id?: string }>();

  // Screen state
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [showOptionsError, setShowOptionsError] = useState(false);
  const [showAddedModal, setShowAddedModal] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Find the product for this route
  const product = products.find((shoe) => shoe.id === id);

  if (!product) {
    return (
      <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
        <ThemedStatusBar />
        <Header showBack showBag />
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>We couldn&apos;t find that product.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const productId = product.id;

  // Button handlers
  async function handleAddToBag() {
    if (!selectedColor || !selectedSize) {
      setShowOptionsError(true);
      return;
    }

    setAddError(null);
    setIsAdding(true);

    try {
      await addToBag(productId, selectedColor, selectedSize);
      setShowAddedModal(true);
    } catch (error) {
      console.error("Unable to add the product to the bag:", error);
      setAddError(
        "We couldn’t add this to your bag. Check your internet connection and try again.",
      );
    } finally {
      setIsAdding(false);
    }
  }

  function handleViewBag() {
    setShowAddedModal(false);
    router.dismissTo("/tabs/bag");
  }

  // Values used by the rendered screen
  const optionsErrorMessage =
    showOptionsError && (!selectedColor || !selectedSize)
      ? !selectedColor && !selectedSize
        ? "Please select a color and size to continue."
        : !selectedColor
          ? "Please select a color to continue."
          : "Please select a size to continue."
      : null;
  const isInWishlist = wishlistIds.includes(product.id);

  function handleToggleWishlist() {
    toggleWishlist(productId);
    showWishlistToast(
      isInWishlist ? "Removed from wishlist" : "Added to wishlist",
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ThemedStatusBar />
      <Header showBack showBag backgroundColor={colors.imageSurface} />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Product Image Section */}
        <View style={styles.productImageContainer}>
          <Image
            source={getColorImage(product, selectedColor)}
            style={styles.productImage}
            resizeMode="contain"
          ></Image>
        </View>

        {/* Product Details Section */}
        <View style={styles.productDetailsSection}>
          <View style={styles.firstRow}>
            <Text style={styles.brandName}>{product.brand}</Text>
            <Pressable
              accessibilityLabel={
                isInWishlist ? "Remove from wishlist" : "Add to wishlist"
              }
              accessibilityRole="button"
              accessibilityState={{ selected: isInWishlist }}
              hitSlop={8}
              onPress={handleToggleWishlist}
            >
              <Ionicons
                name={isInWishlist ? "heart" : "heart-outline"}
                size={24}
                color={isInWishlist ? colors.accent : colors.primary}
              />
            </Pressable>
          </View>

          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.productPrice}>
            {formatCurrency(product.price)}
          </Text>

          {/* Colors */}
          <ColorPicker
            colors={product.colors}
            selectedColor={selectedColor}
            showError={showOptionsError}
            onSelect={setSelectedColor}
          />

          {/* Sizes */}
          <SizePicker
            sizes={product.sizes}
            selectedSize={selectedSize}
            showError={showOptionsError}
            errorMessage={optionsErrorMessage}
            onSelect={setSelectedSize}
          />

          {/* Description: written by an admin, so the section is left out until there is one. */}
          {product.description.trim() ? (
            <View>
              <Text style={styles.productDescription}>Description</Text>
              <ExpandableText style={styles.descriptionText}>
                {product.description}
              </ExpandableText>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <SafeAreaView edges={["bottom"]} style={styles.addToBagFooter}>
        {addError ? (
          <Text accessibilityRole="alert" style={styles.addToBagError}>
            {addError}
          </Text>
        ) : null}
        <TouchableOpacity
          style={[styles.addToBagButton, isAdding && { opacity: 0.6 }]}
          disabled={isAdding}
          onPress={handleAddToBag}
        >
          <Ionicons name="bag-outline" size={24} color={colors.white} />
          <Text style={styles.addToBagText}>Add to Bag</Text>
        </TouchableOpacity>
      </SafeAreaView>

      <AddedToBagModal
        visible={showAddedModal}
        onViewBag={handleViewBag}
        onContinueShopping={() => setShowAddedModal(false)}
      />
    </SafeAreaView>
  );
}
