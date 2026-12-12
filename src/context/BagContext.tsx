import type { BagContextType, BagItem } from "@/types";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useUserStorageKey } from "@/hooks/useUserStorageKey";
import { restoreBagItems } from "@/utils/restore";
import { createContext, useContext, type ReactNode } from "react";

const BagContext = createContext<BagContextType | undefined>(undefined);
const STORAGE_KEY = "shoezam:bag:v1";

// a bag item is identified by its product, color, and size together.
function isSameBagItem(
  item: BagItem,
  productId: string,
  color: string,
  size: string,
) {
  return (
    item.productId === productId && item.color === color && item.size === size
  );
}

export function BagProvider({ children }: { children: ReactNode }) {
  const storageKey = useUserStorageKey(STORAGE_KEY);
  const {
    value: bagItems,
    setValue: setBagItems,
    persistence,
  } = usePersistentState<BagItem[]>(storageKey, [], restoreBagItems);

  function addToBag(productId: string, color: string, size: string) {
    setBagItems((currentBagItems) => {
      const isSameOption = (item: BagItem) =>
        isSameBagItem(item, productId, color, size);

      // if this exact shoe option is already in the bag, increase its quantity.
      if (currentBagItems.some(isSameOption)) {
        return currentBagItems.map((item) =>
          isSameOption(item) ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }

      // otherwise add it with quantity 1.
      return [...currentBagItems, { productId, color, size, quantity: 1 }];
    });
  }

  function increaseQuantity(productId: string, color: string, size: string) {
    setBagItems((currentBagItems) =>
      currentBagItems.map((item) =>
        isSameBagItem(item, productId, color, size)
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ),
    );
  }

  function decreaseQuantity(productId: string, color: string, size: string) {
    setBagItems((currentBagItems) =>
      currentBagItems.flatMap((item) => {
        if (!isSameBagItem(item, productId, color, size)) return [item];

        // removing the last one takes the item out of the bag.
        if (item.quantity <= 1) return [];

        return [{ ...item, quantity: item.quantity - 1 }];
      }),
    );
  }

  function removeFromBag(productId: string, color: string, size: string) {
    setBagItems((currentBagItems) =>
      currentBagItems.filter(
        (item) => !isSameBagItem(item, productId, color, size),
      ),
    );
  }

  function clearBag() {
    setBagItems([]);
  }

  return (
    <BagContext.Provider
      value={{
        bagItems,
        addToBag,
        increaseQuantity,
        decreaseQuantity,
        removeFromBag,
        clearBag,
        persistence,
      }}
    >
      {children}
    </BagContext.Provider>
  );
}

export function useBag() {
  const context = useContext(BagContext);

  if (!context) {
    throw new Error("useBag must be used within BagProvider");
  }

  return context;
}
