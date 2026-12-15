import type { ImageSourcePropType } from "react-native";
import type { PersistenceState } from "./persistence";

export type Product = {
  id: string;
  name: string;
  brand: string;
  price: number;
  // empty until an admin writes one.
  description: string;
  // a picture built into the app, or a web address ({ uri }) from Supabase Storage.
  image: ImageSourcePropType;
  colors: {
    name: string;
    swatch: string;
  }[];
  sizes: string[];
};

export type ProductCardProps = {
  product: Product;
  isInWishlist: boolean;
  onToggleWishlist: (productId: string) => void;
  onPress: () => void;
};

export type ProductsContextType = {
  // the products this person may see, in the order they were added.
  products: Product[];
  getProduct: (productId: string) => Product | undefined;
  persistence: PersistenceState;
};
