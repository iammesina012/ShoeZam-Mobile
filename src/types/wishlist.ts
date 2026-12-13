import type { PersistenceState } from "./persistence";

// just describes what is inside the box: a list of IDs and a toggle button
export type WishlistContextType = {
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  toastMessage: string | null;
  toastIsError: boolean;
  showWishlistToast: (message: string, isError?: boolean) => void;
  persistence: PersistenceState;
};
