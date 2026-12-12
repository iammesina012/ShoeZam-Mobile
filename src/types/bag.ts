import type { PersistenceState } from "./persistence";

export type BagItem = {
  productId: string;
  color: string;
  size: string;
  quantity: number;
};

export type BagContextType = {
  bagItems: BagItem[];
  addToBag: (productId: string, color: string, size: string) => void;
  increaseQuantity: (productId: string, color: string, size: string) => void;
  decreaseQuantity: (productId: string, color: string, size: string) => void;
  removeFromBag: (productId: string, color: string, size: string) => void;
  clearBag: () => void;
  persistence: PersistenceState;
};
