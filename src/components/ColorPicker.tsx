import { styles } from "@/styles/product.styles";
import type { Product } from "@/types";
import { Pressable, Text, View } from "react-native";

type ColorPickerProps = {
  colors: Product["colors"];
  selectedColor: string | null;
  // highlights the choices in red when nothing is picked yet.
  showError: boolean;
  onSelect: (colorName: string) => void;
};

export default function ColorPicker({
  colors,
  selectedColor,
  showError,
  onSelect,
}: ColorPickerProps) {
  return (
    <View>
      <Text style={styles.productColor}>Colors</Text>
      <View style={styles.colorContainer}>
        {colors.map((color) => (
          <Pressable
            key={color.name}
            accessibilityLabel={`Color ${color.name}`}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedColor === color.name }}
            onPress={() => onSelect(color.name)}
            style={[
              styles.colorOption,
              showError && !selectedColor && styles.missingColorOption,
              selectedColor === color.name && styles.selectedColor,
            ]}
          >
            <View
              style={[styles.colorSwatch, { backgroundColor: color.swatch }]}
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
