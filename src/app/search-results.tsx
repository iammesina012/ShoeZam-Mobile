import { useProducts } from "@/context/ProductsContext";
import EmptyState from "@/components/EmptyState";
import SearchBar from "@/components/SearchBar";
import CatalogControls from "@/components/CatalogControls";
import ProductGrid from "@/components/ProductGrid";
import Header from "@/components/Header";
import { useCatalogFilters } from "@/hooks/useCatalogFilters";
import { CATALOG_SORT_OPTIONS } from "@/utils/catalog";
import { useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";
import ThemedStatusBar from "@/components/ThemedStatusBar";

export default function SearchResults() {
  const styles = useThemedStyles(createStyles);
  // reads the search text sent from the home screen.
  const { query: routeQuery } = useLocalSearchParams<{ query?: string }>();
  const { products } = useProducts();
  const [searchQuery, setSearchQuery] = useState(routeQuery ?? "");
  // compare lowercase text so searches ignore capitalization.
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchingProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.brand.toLowerCase().includes(normalizedQuery),
  );

  const {
    filterSections,
    getResultCount,
    applyFilters,
    sortOption,
    setSortOption,
    sortedProducts,
  } = useCatalogFilters({
    products: matchingProducts,
    optionProducts: products,
    includeBrandFilter: true,
  });

  return (
    <SafeAreaView style={styles.screen}>
      <ThemedStatusBar />
      {/* back button, search bar, and bag. */}
      <Header
        showBack
        showBag
        search={
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => setSearchQuery((current) => current.trim())}
          />
        }
      />

      {/* connects the filter and sort sheets to this screen's product state. */}
      <CatalogControls
        filterSections={filterSections}
        getResultCount={getResultCount}
        onApplyFilters={applyFilters}
        sortOptions={CATALOG_SORT_OPTIONS}
        selectedSort={sortOption}
        onSortChange={setSortOption}
      />

      {sortedProducts.length > 0 ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Product Catalog */}
          <View style={styles.productCatalogSection}>
            <ProductGrid products={sortedProducts} style={styles.productGrid} />
          </View>
        </ScrollView>
      ) : (
        <EmptyState
          icon="search-outline"
          title="No products found"
          message="Try a different product name or brand."
        />
      )}

    </SafeAreaView>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    // ---------- Product Catalog ----------
    productCatalogSection: {
      marginTop: 0,
    },
    productGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      marginTop: 14,
      paddingHorizontal: 20,
      rowGap: 20,
    },
  });
