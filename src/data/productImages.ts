import type { ImageSourcePropType } from "react-native";

// Shown when a product has no picture, for example an old order whose product was
// deleted. Every product normally has its own picture, uploaded by an admin.
export const FALLBACK_PRODUCT_IMAGE: ImageSourcePropType = require("@/assets/logo.png");
