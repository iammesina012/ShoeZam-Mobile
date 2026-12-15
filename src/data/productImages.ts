import type { ImageSourcePropType } from "react-native";

// The pictures of the first 5 shoes ship inside the app. A shoe whose row in the
// Supabase "products" table has no picture address yet uses its built-in picture from
// here. Once an admin uploads a picture, the uploaded one is used instead, and this list
// can be deleted when all of them have been uploaded.
export const BUNDLED_PRODUCT_IMAGES: Record<string, ImageSourcePropType> = {
  "1": require("@/assets/images/products/adidas/adidas-blondey-mccoy-adidas-superstar-80-white.png"),
  "2": require("@/assets/images/products/converse/converse-chuck-70-trippy-heel-mens.png"),
  "3": require("@/assets/images/products/new-balance/new-balance-574-core-mens.png"),
  "4": require("@/assets/images/products/nike/nike-sb-ben-and-jerrys-dunk-low-pro-2020.png"),
  "5": require("@/assets/images/products/vans/vans-old-skool-lx-comme-des-garcons-black.png"),
};

// Shown for a shoe that has neither an uploaded picture nor a built-in one.
export const FALLBACK_PRODUCT_IMAGE = BUNDLED_PRODUCT_IMAGES["1"];
