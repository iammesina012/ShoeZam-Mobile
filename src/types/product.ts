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
  // hidden products are not shown to customers (only admins can see them).
  isHidden: boolean;
  // just the color names, for example "Wolf Grey".
  colors: string[];
  sizes: string[];
};

export type ProductCardProps = {
  product: Product;
  isInWishlist: boolean;
  onToggleWishlist: (productId: string) => void;
  onPress: () => void;
};

// A picture chosen from the photo library, as base64 text. It is chosen without any
// compression, so a PNG with a see-through background stays a PNG (a compressed picture
// becomes a JPEG, which turns the see-through parts black).
export type ProductPictureFile = {
  base64: string;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
};

// What an admin fills in when adding or changing a product.
export type ProductInput = {
  name: string;
  brand: string;
  price: number;
  description: string;
  colors: Product["colors"];
  sizes: string[];
  isHidden: boolean;
  // a newly chosen picture file. Leave out to keep the current picture.
  picture?: ProductPictureFile | null;
};

export type ProductsContextType = {
  // the products customers can see, in the order they were added.
  products: Product[];
  // every product including hidden ones. Only an admin gets hidden ones from the database.
  allProducts: Product[];
  addProduct: (input: ProductInput) => Promise<void>;
  updateProduct: (productId: string, input: ProductInput) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  getProduct: (productId: string) => Product | undefined;
  persistence: PersistenceState;
};
