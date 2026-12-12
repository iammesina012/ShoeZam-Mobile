import type { CatalogFilterSection } from "@/components/CatalogControls";
import type { Product } from "@/types";
import {
  type CatalogSortValue,
  filterCatalogProducts,
  getCatalogOptions,
  sortCatalogProducts,
} from "@/utils/catalog";
import { useState } from "react";

type UseCatalogFiltersOptions = {
  // the products that filters and sorting are applied to.
  products: Product[];
  // the products the filter choices are built from. Defaults to `products`.
  optionProducts?: Product[];
  // show a brand filter group (not needed on a single brand's page).
  includeBrandFilter?: boolean;
};

// Keeps the chosen filters and sort order for a product list screen, and
// builds the pieces CatalogControls needs.
export function useCatalogFilters({
  products,
  optionProducts = products,
  includeBrandFilter = false,
}: UseCatalogFiltersOptions) {
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  // show products in name order until another sort option is chosen.
  const [sortOption, setSortOption] = useState<CatalogSortValue>("name-ascending");

  const { brands, colors, sizes } = getCatalogOptions(optionProducts);
  const filterSections: CatalogFilterSection[] = [
    ...(includeBrandFilter
      ? [
          {
            id: "brands",
            title: "Brand",
            options: brands,
            selectedValues: selectedBrands,
          },
        ]
      : []),
    {
      id: "colors",
      title: "Color",
      options: colors,
      selectedValues: selectedColors,
    },
    {
      id: "sizes",
      title: "Size",
      options: sizes,
      selectedValues: selectedSizes,
      isSize: true,
    },
  ];

  // each active filter group must match; within a group, any selected option can match.
  function getResultCount(filters: Record<string, string[]>) {
    return filterCatalogProducts(products, filters).length;
  }

  function applyFilters(filters: Record<string, string[]>) {
    setSelectedBrands(filters.brands ?? []);
    setSelectedColors(filters.colors ?? []);
    setSelectedSizes(filters.sizes ?? []);
  }

  const sortedProducts = sortCatalogProducts(
    filterCatalogProducts(products, {
      brands: selectedBrands,
      colors: selectedColors,
      sizes: selectedSizes,
    }),
    sortOption,
  );

  return {
    filterSections,
    getResultCount,
    applyFilters,
    sortOption,
    setSortOption,
    sortedProducts,
  };
}
