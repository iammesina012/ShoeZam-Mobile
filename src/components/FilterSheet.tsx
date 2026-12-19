import BottomSheet from "@/components/BottomSheet";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";

// describes one group of filter choices.
export type CatalogFilterSection = {
  id: string;
  title: string;
  options: string[];
  selectedValues: string[];
  isSize?: boolean;
};

type FilterSheetProps = {
  sections: CatalogFilterSection[];
  getResultCount: (filters: Record<string, string[]>) => number;
  onApply: (filters: Record<string, string[]>) => void;
  onClose: () => void;
};

export default function FilterSheet({
  sections,
  getResultCount,
  onApply,
  onClose,
}: FilterSheetProps) {
  const styles = useThemedStyles(createStyles);
  // keep choices separate until the shopper applies them. Start with the
  // filters that are already active.
  const [draftFilters, setDraftFilters] = useState<Record<string, string[]>>(
    () =>
      Object.fromEntries(
        sections.map((section) => [section.id, [...section.selectedValues]]),
      ),
  );

  function toggleOption(sectionId: string, value: string) {
    // add an option to its group, or remove it if already selected.
    setDraftFilters((currentFilters) => {
      const selectedValues = currentFilters[sectionId] ?? [];
      return {
        ...currentFilters,
        [sectionId]: selectedValues.includes(value)
          ? selectedValues.filter((selectedValue) => selectedValue !== value)
          : [...selectedValues, value],
      };
    });
  }

  function clearFilters() {
    // clear the pending choices in every filter group.
    setDraftFilters(
      Object.fromEntries(sections.map((section) => [section.id, []])),
    );
  }

  // preview the number of results before applying the pending filters.
  const draftResultCount = getResultCount(draftFilters);

  return (
    <BottomSheet title="Filter" onClose={onClose}>
      <ScrollView style={styles.options} showsVerticalScrollIndicator={false}>
        {/* show one set of choices for each filter group. */}
        {sections.map((section) => (
          <View key={section.id}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.optionList}>
              {section.options.map((option) => {
                const isSelected = (draftFilters[section.id] ?? []).includes(
                  option,
                );
                return (
                  <TouchableOpacity
                    key={option}
                    accessibilityLabel={`${section.title} ${option}`}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    style={[
                      styles.option,
                      section.isSize && styles.sizeOption,
                      isSelected && styles.selectedOption,
                    ]}
                    onPress={() => toggleOption(section.id, option)}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        isSelected && styles.selectedOptionText,
                      ]}
                    >
                      {option}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.clearButton}
          onPress={clearFilters}
        >
          <Text style={styles.clearButtonText}>Clear</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.applyButton}
          onPress={() => {
            // apply the pending choices and close the filter sheet.
            onApply(draftFilters);
            onClose();
          }}
        >
          <Text style={styles.applyButtonText}>
            Show {draftResultCount}{" "}
            {draftResultCount === 1 ? "product" : "products"}
          </Text>
        </TouchableOpacity>
      </View>
    </BottomSheet>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    options: {
      paddingHorizontal: 20,
    },
    sectionTitle: {
      marginTop: 20,
      marginBottom: 10,
      fontSize: 16,
      fontWeight: "600",
      color: colors.primary,
    },
    optionList: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    option: {
      minHeight: 40,
      justifyContent: "center",
      paddingHorizontal: 14,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      borderRadius: 20,
    },
    sizeOption: {
      minWidth: 48,
      alignItems: "center",
    },
    selectedOption: {
      borderColor: colors.accent,
      backgroundColor: colors.accent,
    },
    optionText: {
      color: colors.primary,
      fontSize: 14,
    },
    selectedOptionText: {
      color: colors.white,
    },
    footer: {
      flexDirection: "row",
      gap: 12,
      paddingHorizontal: 20,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    clearButton: {
      minWidth: 96,
      minHeight: 48,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.borderStrong,
      borderRadius: 12,
    },
    clearButtonText: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: "600",
    },
    applyButton: {
      flex: 1,
      minHeight: 48,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.accent,
      borderRadius: 12,
    },
    applyButtonText: {
      color: colors.white,
      fontSize: 15,
      fontWeight: "600",
    },
  });
