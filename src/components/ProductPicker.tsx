import BottomSheet from "@/components/BottomSheet";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";
import type { Product } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

function Radio({ isSelected }: { isSelected: boolean }) {
  const { colors } = useTheme();

  return (
    <Ionicons
      name={isSelected ? "radio-button-on" : "radio-button-off"}
      size={22}
      color={isSelected ? colors.accent : colors.secondary}
    />
  );
}

type ProductPickerProps = {
  // the products that can be picked.
  products: Product[];
  // the name shown in the closed box, or null when none is picked.
  selectedName: string | null;
  selectedId: string | null;
  onSelect: (productId: string | null) => void;
};

// A dropdown for picking one product, or none. It opens a searchable list, so it
// stays tidy however many products there are.
export default function ProductPicker({
  products,
  selectedName,
  selectedId,
  onSelect,
}: ProductPickerProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { height } = useWindowDimensions();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const matches = products.filter((product) =>
    `${product.brand} ${product.name}`.toLowerCase().includes(query),
  );

  function close() {
    setIsOpen(false);
    setSearch("");
  }

  function choose(productId: string | null) {
    onSelect(productId);
    close();
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Linked product: ${selectedName ?? "None"}`}
        style={styles.field}
        onPress={() => setIsOpen(true)}
      >
        <Text numberOfLines={1} style={styles.fieldText}>
          {selectedName ?? "None"}
        </Text>
        <Ionicons name="chevron-down" size={20} color={colors.secondary} />
      </Pressable>

      {isOpen ? (
        <BottomSheet title="Select Product" onClose={close}>
          <TextInput
            accessibilityLabel="Search products"
            placeholder="Search products"
            placeholderTextColor={colors.secondary}
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            style={styles.search}
          />
          <FlatList
            data={matches}
            keyExtractor={(product) => product.id}
            // a fixed height, so the search box doesn't drop behind the keyboard
            // when only a few products match.
            style={{ height: height * 0.55 }}
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={
              query ? undefined : (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityState={{ selected: selectedId === null }}
                  style={styles.option}
                  onPress={() => choose(null)}
                >
                  <Text style={styles.name}>None</Text>
                  <Radio isSelected={selectedId === null} />
                </TouchableOpacity>
              )
            }
            ListEmptyComponent={
              <Text style={styles.noMatch}>No products found.</Text>
            }
            renderItem={({ item: product }) => (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={{ selected: selectedId === product.id }}
                style={styles.option}
                onPress={() => choose(product.id)}
              >
                <Image
                  source={product.image}
                  style={styles.picture}
                  resizeMode="contain"
                />
                <View style={styles.info}>
                  <Text numberOfLines={1} style={styles.name}>
                    {product.name}
                  </Text>
                  <Text style={styles.brand}>{product.brand}</Text>
                </View>
                <Radio isSelected={selectedId === product.id} />
              </TouchableOpacity>
            )}
          />
        </BottomSheet>
      ) : null}
    </>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    field: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    fieldText: {
      flex: 1,
      color: colors.primary,
      fontSize: 15,
    },
    search: {
      margin: 20,
      marginBottom: 8,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      color: colors.primary,
      fontSize: 15,
    },
    option: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      minHeight: 56,
      paddingHorizontal: 20,
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    picture: {
      width: 44,
      height: 44,
      borderRadius: 8,
      backgroundColor: colors.imageSurface,
    },
    info: {
      flex: 1,
    },
    name: {
      flexShrink: 1,
      flexGrow: 1,
      color: colors.primary,
      fontSize: 15,
    },
    brand: {
      color: colors.secondary,
      fontSize: 12,
    },
    noMatch: {
      padding: 20,
      color: colors.secondary,
      textAlign: "center",
    },
  });
