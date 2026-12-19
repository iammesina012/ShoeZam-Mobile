import EmptyState from "@/components/EmptyState";
import Header from "@/components/Header";
import ProductGrid from "@/components/ProductGrid";
import { useWishlist } from "@/context/WishlistContext";
import { useBrands } from "@/context/BrandsContext";
import { useProducts } from "@/context/ProductsContext";
import { createStyles } from "@/styles/wishlist.styles";
import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

export default function Wishlist() {
  const styles = useThemedStyles(createStyles);
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const { wishlistIds } = useWishlist();
  const { products } = useProducts();
  const { brands } = useBrands();
  const isEmpty = wishlistIds.length === 0;

  const selectedBrandName = brands.find(
    (brand) => brand.id === selectedBrand,
  )?.name;

  const wishlistedProducts = products.filter(
    (product) =>
      wishlistIds.includes(product.id) &&
      (selectedBrandName === undefined || product.brand === selectedBrandName),
  ).sort(
    (firstProduct, secondProduct) =>
      wishlistIds.indexOf(secondProduct.id) -
      wishlistIds.indexOf(firstProduct.id),
  );

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
      {/* App Bar */}
      <Header title="My Wishlist" />

      {!isEmpty && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.brandScrollView}
          contentContainerStyle={styles.brandScrollContainer}
        >
          <Pressable
            style={[
              styles.allCard,
              selectedBrand === null && styles.selectedBrand,
            ]}
            onPress={() => setSelectedBrand(null)}
          >
            <Text
              style={[
                styles.allName,
                selectedBrand === null && styles.selectedBrandName,
              ]}
            >
              All
            </Text>
          </Pressable>
          {brands.map((brand) => (
            <Pressable
              key={brand.id}
              onPress={() => setSelectedBrand(brand.id)}
              style={[
                styles.brandCard,
                selectedBrand === brand.id && styles.selectedBrand,
              ]}
            >
              <Text
                style={[
                  styles.brandName,
                  selectedBrand === brand.id && styles.selectedBrandName,
                ]}
              >
                {brand.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {/* Product Catalog / Empty State */}
      <View style={styles.catalogWrapper}>
        {isEmpty ? (
          <EmptyState
            icon="heart-outline"
            title="Your wishlist is empty"
            message="Start adding your favorite shoes to your wishlist."
            actionLabel="Browse Products"
            onAction={() => router.replace("/tabs")}
          />
        ) : wishlistedProducts.length === 0 ? (
          <EmptyState
            icon="heart-outline"
            title={`No ${selectedBrandName} shoes saved yet`}
            message="Try another brand or view all your wishlist items."
            actionLabel="Show All"
            onAction={() => setSelectedBrand(null)}
          />
        ) : (
          <ScrollView showsVerticalScrollIndicator={false}>
            <ProductGrid
              products={wishlistedProducts}
              style={styles.productGrid}
            />
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}
