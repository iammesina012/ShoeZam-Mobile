import type { ImageSourcePropType } from "react-native";
import type { PersistenceState } from "./persistence";
import type { PictureFile } from "./picture";

export type Brand = {
  id: string;
  name: string;
  // the logo from Supabase Storage, or null until an admin uploads one.
  logo: ImageSourcePropType | null;
};

// What an admin fills in when adding or changing a brand.
export type BrandInput = {
  name: string;
  // a newly chosen logo. Leave out to keep the current logo.
  logo?: PictureFile | null;
};

export type BrandsContextType = {
  // in the order they were added.
  brands: Brand[];
  addBrand: (input: BrandInput) => Promise<void>;
  updateBrand: (brandId: string, input: BrandInput) => Promise<void>;
  deleteBrand: (brandId: string) => Promise<void>;
  persistence: PersistenceState;
  // fetches the latest without covering the screen (pull to refresh).
  refresh: () => Promise<void>;
};
