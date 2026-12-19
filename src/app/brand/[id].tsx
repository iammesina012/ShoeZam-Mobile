import EmptyState from "@/components/EmptyState";
import Header from "@/components/Header";
import ProductGrid from "@/components/ProductGrid";
import CatalogControls from "@/components/CatalogControls";
import { useBrands } from "@/context/BrandsContext";
import { useProducts } from "@/context/ProductsContext";
import { useCatalogFilters } from "@/hooks/useCatalogFilters";
import { createStyles } from "@/styles/brand.styles";
import { CATALOG_SORT_OPTIONS } from "@/utils/catalog";
import { useLocalSearchParams } from "expo-router";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

export default function BrandCollection() {
  const styles = useThemedStyles(createStyles);
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { products } = useProducts();
  const { brands } = useBrands();
  // use the brand id from the route to get its name and products.
  const brand = brands.find((item) => item.id === id);
  const brandProducts = brand
    ? products.filter((product) => product.brand === brand.name)
    : [];
  const {
    filterSections,
    getResultCount,
    applyFilters,
    sortOption,
    setSortOption,
    sortedProducts,
  } = useCatalogFilters({ products: brandProducts });

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
      <Header
        title={brand?.name ?? "Brand"}
        centerTitle
        showBack
        showBag
      />

      {brand ? (
        brandProducts.length === 0 ? (
          <EmptyState
            icon="shirt-outline"
            title="No products yet"
            message="No products are available for this brand yet."
          />
        ) : (
          <>
            {/* use the shared filter and sort controls for this brand. */}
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
                <ProductGrid
                  products={sortedProducts}
                  style={styles.productGrid}
                />
              </ScrollView>
            ) : (
              <EmptyState
                icon="search-outline"
                title="No products found"
                message="Try changing or clearing your filters."
              />
            )}
          </>
        )
      ) : (
        <EmptyState
          icon="alert-circle-outline"
          title="Brand not found"
          message="We couldn’t find that brand."
        />
      )}
    </SafeAreaView>
  );
}
