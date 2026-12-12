import BottomSheet from "@/components/BottomSheet";
import { COLORS } from "@/theme/colors";
import type { CatalogSortOption, CatalogSortValue } from "@/utils/catalog";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

type SortSheetProps = {
  options: CatalogSortOption[];
  selectedValue: CatalogSortValue;
  onSelect: (value: CatalogSortValue) => void;
  onClose: () => void;
};

export default function SortSheet({
  options,
  selectedValue,
  onSelect,
  onClose,
}: SortSheetProps) {
  return (
    <BottomSheet title="Sort by" onClose={onClose}>
      {/* show each sort choice and mark the active one. */}
      {options.map((option) => (
        <TouchableOpacity
          key={option.value}
          accessibilityRole="button"
          accessibilityState={{ selected: selectedValue === option.value }}
          style={styles.option}
          onPress={() => {
            // apply the selected sort option and close the sheet.
            onSelect(option.value);
            onClose();
          }}
        >
          <Text style={styles.optionText}>{option.label}</Text>
          {selectedValue === option.value && (
            <Ionicons name="checkmark" size={22} color={COLORS.accent} />
          )}
        </TouchableOpacity>
      ))}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  option: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  optionText: {
    color: COLORS.primary,
    fontSize: 15,
  },
});
