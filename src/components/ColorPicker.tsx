import { createStyles } from "@/styles/product.styles";
import type { Product } from "@/types";
import { Pressable, Text, View } from "react-native";
import { useThemedStyles } from "@/context/ThemeContext";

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
  const styles = useThemedStyles(createStyles);
  return (
    <View>
      <Text style={styles.productColor}>Colors</Text>
      <View style={styles.colorContainer}>
        {colors.map((color) => (
          <Pressable
            key={color}
            accessibilityLabel={`Color ${color}`}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedColor === color }}
            onPress={() => onSelect(color)}
            style={[
              styles.colorOption,
              showError && !selectedColor && styles.missingColorOption,
              selectedColor === color && styles.selectedColor,
            ]}
          >
            <Text style={styles.sizeText}>{color}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
