import EmptyState from "@/components/EmptyState";
import Header from "@/components/Header";
import ProductGrid from "@/components/ProductGrid";
import CatalogControls from "@/components/CatalogControls";
import { BRANDS } from "@/data/brands";
import { PRODUCTS } from "@/data/products";
import { useCatalogFilters } from "@/hooks/useCatalogFilters";
import { styles } from "@/styles/brand.styles";
import { CATALOG_SORT_OPTIONS } from "@/utils/catalog";
import { useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function BrandCollection() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  // use the brand id from the route to get its name and products.
  const brand = BRANDS.find((item) => item.id === id);
  const brandProducts = brand
    ? PRODUCTS.filter((product) => product.brand === brand.name)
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
      <StatusBar style="dark" />
      <Header
        title={brand?.name ?? "Brand not found"}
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
                message="No products match your filters. Try changing or clearing them."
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
