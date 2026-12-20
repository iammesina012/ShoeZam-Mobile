import type { Product } from "@/types";
import type { ImageSourcePropType } from "react-native";

// The picture of a product in one color, or its main picture when that color has none.
export function getColorImage(
  product: Product,
  color: string | null,
): ImageSourcePropType {
  const url = color ? product.colorImages[color] : undefined;

  return url ? { uri: url } : product.image;
}
