import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";
import type { SearchBarProps } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, TextInput, View } from "react-native";

export default function SearchBar({ placeholder = "Search...", value, onChangeText, onSubmitEditing, containerStyle }: SearchBarProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={[styles.searchBar, containerStyle]}>
      <TextInput
        accessibilityLabel="Search"
        returnKeyType="search"
        style={styles.searchInput}
        placeholder={placeholder}
        placeholderTextColor={colors.secondary}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
      />

      <Ionicons name="search-outline" size={20} color={colors.secondary} />
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    searchBar: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      height: 48,
      borderRadius: 14,
      paddingHorizontal: 16,
    },
    searchInput: {
      flex: 1,
      color: colors.primary,
    },
  });
