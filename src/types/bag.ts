import type { PersistenceState } from "./persistence";

export type BagItem = {
  productId: string;
  color: string;
  size: string;
  quantity: number;
};

export type BagContextType = {
  bagItems: BagItem[];
  // These save to Supabase and throw if the save fails.
  addToBag: (productId: string, color: string, size: string) => Promise<void>;
  increaseQuantity: (
    productId: string,
    color: string,
    size: string,
  ) => Promise<void>;
  decreaseQuantity: (
    productId: string,
    color: string,
    size: string,
  ) => Promise<void>;
  removeFromBag: (
    productId: string,
    color: string,
    size: string,
  ) => Promise<void>;
  clearBag: () => void;
  persistence: PersistenceState;
};
