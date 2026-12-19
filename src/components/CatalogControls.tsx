import FilterSheet, {
  type CatalogFilterSection,
} from "@/components/FilterSheet";
import SortSheet from "@/components/SortSheet";
import type { CatalogSortOption, CatalogSortValue } from "@/utils/catalog";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";

// screens import these types from here.
export type { CatalogFilterSection, CatalogSortOption };

type CatalogControlsProps = {
  filterSections: CatalogFilterSection[];
  getResultCount: (filters: Record<string, string[]>) => number;
  onApplyFilters: (filters: Record<string, string[]>) => void;
  sortOptions: CatalogSortOption[];
  selectedSort: CatalogSortValue;
  onSortChange: (value: CatalogSortValue) => void;
};

// The Filter and Sort by buttons that open their sheets.
export default function CatalogControls({
  filterSections,
  getResultCount,
  onApplyFilters,
  sortOptions,
  selectedSort,
  onSortChange,
}: CatalogControlsProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [isSortVisible, setIsSortVisible] = useState(false);

  return (
    <>
      <View style={styles.catalogControls}>
        <TouchableOpacity
          accessibilityLabel="Filter products"
          accessibilityRole="button"
          style={styles.catalogControlButton}
          onPress={() => setIsFilterVisible(true)}
        >
          <Ionicons name="options-outline" size={20} color={colors.accent} />
          <Text style={styles.catalogControlText}>Filter</Text>
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityLabel="Sort products"
          accessibilityRole="button"
          style={styles.catalogControlButton}
          onPress={() => setIsSortVisible(true)}
        >
          <Ionicons
            name="swap-vertical-outline"
            size={20}
            color={colors.accent}
          />
          <Text style={styles.catalogControlText}>Sort by</Text>
        </TouchableOpacity>
      </View>

      {isFilterVisible ? (
        <FilterSheet
          sections={filterSections}
          getResultCount={getResultCount}
          onApply={onApplyFilters}
          onClose={() => setIsFilterVisible(false)}
        />
      ) : null}

      {isSortVisible ? (
        <SortSheet
          options={sortOptions}
          selectedValue={selectedSort}
          onSelect={onSortChange}
          onClose={() => setIsSortVisible(false)}
        />
      ) : null}
    </>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    catalogControls: {
      flexDirection: "row",
      alignItems: "center",
      marginHorizontal: 20,
      marginTop: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    catalogControlButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      minHeight: 48,
    },
    catalogControlText: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "600",
    },
  });
