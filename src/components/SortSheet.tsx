import BottomSheet from "@/components/BottomSheet";
import type { CatalogSortOption, CatalogSortValue } from "@/utils/catalog";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";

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
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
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
            <Ionicons name="checkmark" size={22} color={colors.accent} />
          )}
        </TouchableOpacity>
      ))}
    </BottomSheet>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    option: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginHorizontal: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    optionText: {
      color: colors.primary,
      fontSize: 15,
    },
  });
