import { useAuth } from "@/context/AuthContext";
import { getSupabaseClient } from "@/lib/supabase";
import type { BagContextType, BagItem, PersistenceState } from "@/types";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

const BagContext = createContext<BagContextType | undefined>(undefined);

// A row of the Supabase "bag_items" table.
type BagRow = {
  product_id: string;
  color: string;
  size: string;
  quantity: number;
};

type BagLoad = { userId: string | null; status: "ready" | "error" };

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
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  // The newest bag, readable at any moment. Bag changes run one after another
  // (see updateLine), so each one starts from the result of the one before.
  const latestBag = useRef<BagItem[]>([]);
  const updateQueue = useRef<Promise<unknown>>(Promise.resolve());
  const [bagLoad, setBagLoad] = useState<BagLoad>({
    userId: null,
    status: "ready",
  });
  const [loadAttempt, setLoadAttempt] = useState(0);

  function showBag(items: BagItem[]) {
    latestBag.current = items;
    setBagItems(items);
  }

  useEffect(() => {
    if (!userId) return;

    let isActive = true;

    async function loadBag() {
      const { data, error } = await getSupabaseClient()
        .from("bag_items")
        .select("product_id, color, size, quantity")
        .order("created_at", { ascending: true });

      if (!isActive) return;

      if (error) {
        console.error("Unable to load the bag from Supabase:", error);
        setBagLoad({ userId, status: "error" });
        return;
      }

      showBag(
        (data as BagRow[]).map((row) => ({
          productId: row.product_id,
          color: row.color,
          size: row.size,
          quantity: row.quantity,
        })),
      );
      setBagLoad({ userId, status: "ready" });
    }

    void loadBag();

    return () => {
      isActive = false;
    };
  }, [userId, loadAttempt]);

  // Loading until the bag of the signed-in user has been fetched.
  const bagStatus = !userId
    ? "ready"
    : bagLoad.userId === userId
      ? bagLoad.status
      : "loading";

  const persistence: PersistenceState = {
    status: bagStatus,
    error: bagStatus === "error" ? "load" : null,
    retry: () => {
      setBagLoad({ userId: null, status: "ready" });
      setLoadAttempt((attempt) => attempt + 1);
    },
  };

  // Changes one bag line: works out its new quantity, saves it to Supabase and
  // only then shows it. A quantity of 0 removes the line. It throws if the
  // save fails, and the bag stays as it was.
  function updateLine(
    productId: string,
    color: string,
    size: string,
    getNewQuantity: (currentQuantity: number) => number,
  ): Promise<void> {
    const run = async () => {
      const currentBag = latestBag.current;
      const existing = currentBag.find((item) =>
        isSameBagItem(item, productId, color, size),
      );
      const newQuantity = getNewQuantity(existing?.quantity ?? 0);

      if (!existing && newQuantity <= 0) return;

      const table = getSupabaseClient().from("bag_items");

      if (newQuantity <= 0) {
        const { error } = await table
          .delete()
          .eq("product_id", productId)
          .eq("color", color)
          .eq("size", size);

        if (error) throw error;

        showBag(
          currentBag.filter(
            (item) => !isSameBagItem(item, productId, color, size),
          ),
        );
        return;
      }

      const { error } = await table.upsert(
        { product_id: productId, color, size, quantity: newQuantity },
        { onConflict: "user_id,product_id,color,size" },
      );

      if (error) throw error;

      showBag(
        existing
          ? currentBag.map((item) =>
              isSameBagItem(item, productId, color, size)
                ? { ...item, quantity: newQuantity }
                : item,
            )
          : [
              ...currentBag,
              { productId, color, size, quantity: newQuantity },
            ],
      );
    };

    const result = updateQueue.current.then(run);
    // A failed change must not stop the changes queued after it.
    updateQueue.current = result.catch(() => undefined);
    return result;
  }

  function addToBag(productId: string, color: string, size: string) {
    return updateLine(productId, color, size, (quantity) => quantity + 1);
  }

  function increaseQuantity(productId: string, color: string, size: string) {
    return updateLine(productId, color, size, (quantity) =>
      quantity > 0 ? quantity + 1 : 0,
    );
  }

  function decreaseQuantity(productId: string, color: string, size: string) {
    return updateLine(productId, color, size, (quantity) => quantity - 1);
  }

  function removeFromBag(productId: string, color: string, size: string) {
    return updateLine(productId, color, size, () => 0);
  }

  // Used after an order is placed. The database already emptied the bag when it
  // saved the order (place_order), so this only clears the copy in the app.
  function clearBag() {
    showBag([]);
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
