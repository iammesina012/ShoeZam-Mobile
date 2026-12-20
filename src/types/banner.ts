import type { PictureFile } from "./picture";

export type Banner = {
  id: string;
  // the web address of the picture in Supabase Storage.
  imageUrl: string;
  // the product a tap opens, or null.
  productId: string | null;
};

// What an admin fills in when adding or changing a banner.
export type BannerInput = {
  productId: string | null;
  // a newly chosen picture. Leave out to keep the current one.
  picture?: PictureFile | null;
};

export type BannersContextType = {
  // in the order they were added.
  banners: Banner[];
  status: "loading" | "ready" | "error";
  retry: () => void;
  // fetches the latest without covering the screen (pull to refresh).
  refresh: () => Promise<void>;
  // These save to Supabase and throw if the save fails.
  addBanner: (input: BannerInput) => Promise<void>;
  updateBanner: (bannerId: string, input: BannerInput) => Promise<void>;
  deleteBanner: (bannerId: string) => Promise<void>;
};
