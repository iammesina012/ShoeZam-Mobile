import CatalogControls from "@/components/CatalogControls";
import EmptyState from "@/components/EmptyState";
import Header from "@/components/Header";
import ProductGrid from "@/components/ProductGrid";
import { useProducts } from "@/context/ProductsContext";
import { useCatalogFilters } from "@/hooks/useCatalogFilters";
import { createStyles } from "@/styles/catalog.styles";
import { CATALOG_SORT_OPTIONS } from "@/utils/catalog";
import { router } from "expo-router";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

export default function ShopAll() {
  const styles = useThemedStyles(createStyles);
  const { products } = useProducts();
  const {
    filterSections,
    getResultCount,
    applyFilters,
    sortOption,
    setSortOption,
    sortedProducts,
  } = useCatalogFilters({ products });

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
      {/* return to home even when this screen was opened directly. */}
      <Header
        title="All Products"
        centerTitle
        showBack
        showBag
        onBackPress={() => router.dismissTo("/tabs")}
      />

      {/* reuse the same filter and sort sheets as the other catalog screens. */}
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
          <ProductGrid products={sortedProducts} style={styles.productGrid} />
        </ScrollView>
      ) : (
        <EmptyState
          icon="search-outline"
          title="No products found"
          message="Try changing or clearing your filters."
        />
      )}
    </SafeAreaView>
  );
}
