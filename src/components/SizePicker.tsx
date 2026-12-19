import { createStyles } from "@/styles/product.styles";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useThemedStyles } from "@/context/ThemeContext";

type SizePickerProps = {
  sizes: string[];
  selectedSize: string | null;
  // highlights the choices in red when nothing is picked yet.
  showError: boolean;
  // message shown under the sizes, or null for none.
  errorMessage: string | null;
  onSelect: (size: string) => void;
};

export default function SizePicker({
  sizes,
  selectedSize,
  showError,
  errorMessage,
  onSelect,
}: SizePickerProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View>
      <Text style={styles.productSize}>Sizes</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.sizeContainer}>
          {sizes.map((size) => (
            <Pressable
              key={size}
              accessibilityLabel={`Size ${size}`}
              accessibilityRole="button"
              accessibilityState={{ selected: selectedSize === size }}
              onPress={() => onSelect(size)}
              style={[
                styles.sizeOption,
                showError && !selectedSize && styles.missingSizeOption,
                selectedSize === size && styles.selectedSize,
              ]}
            >
              <Text style={styles.sizeText}>{size}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      {errorMessage ? (
        <Text style={styles.optionsError}>{errorMessage}</Text>
      ) : null}
    </View>
  );
}
