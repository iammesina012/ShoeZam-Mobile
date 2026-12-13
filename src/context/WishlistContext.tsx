import { useAuth } from "@/context/AuthContext";
import { getSupabaseClient } from "@/lib/supabase";
import type { PersistenceState, WishlistContextType } from "@/types";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

// make an empty box (it starts with nothing inside)
const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

type WishlistLoad = { userId: string | null; status: "ready" | "error" };

// it is the component or function that owns the wishlist and shares it with everything inside its tags
export function WishlistProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  // list of hearted IDs, the one who sets the new array, and the array starts empty.
  // The list lives in the Supabase "wishlist" table.
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistLoad, setWishlistLoad] = useState<WishlistLoad>({
    userId: null,
    status: "ready",
  });
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastIsError, setToastIsError] = useState(false);
  const toastTime = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTime.current) clearTimeout(toastTime.current);
    };
  }, []);

  useEffect(() => {
    if (!userId) return;

    let isActive = true;

    async function loadWishlist() {
      const { data, error } = await getSupabaseClient()
        .from("wishlist")
        .select("product_id")
        .order("created_at", { ascending: true });

      if (!isActive) return;

      if (error) {
        console.error("Unable to load the wishlist from Supabase:", error);
        setWishlistLoad({ userId, status: "error" });
        return;
      }

      setWishlistIds(
        (data as { product_id: string }[]).map((row) => row.product_id),
      );
      setWishlistLoad({ userId, status: "ready" });
    }

    void loadWishlist();

    return () => {
      isActive = false;
    };
  }, [userId, loadAttempt]);

  // Loading until the wishlist of the signed-in user has been fetched.
  const wishlistStatus = !userId
    ? "ready"
    : wishlistLoad.userId === userId
      ? wishlistLoad.status
      : "loading";

  const persistence: PersistenceState = {
    status: wishlistStatus,
    error: wishlistStatus === "error" ? "load" : null,
    retry: () => {
      setWishlistLoad({ userId: null, status: "ready" });
      setLoadAttempt((attempt) => attempt + 1);
    },
  };

  function showWishlistToast(message: string, isError = false) {
    setToastMessage(message);
    setToastIsError(isError);

    if (toastTime.current) clearTimeout(toastTime.current);
    toastTime.current = setTimeout(() => setToastMessage(null), 3000);
  }

  // the wishlist button logic
  // The heart changes at once. Supabase saves in the background, and if that
  // fails the heart goes back and a message explains why.
  function toggleWishlist(productId: string) {
    if (!userId) return;

    const wasInWishlist = wishlistIds.includes(productId);

    setWishlistIds(
      (currentIds) =>
        wasInWishlist // was the ID already in the list?
          ? currentIds.filter((id) => id !== productId) // if yes, make a new list without it
          : [...currentIds, productId], // if no, make a new list with it added at the end
    );

    void saveToggle(productId, wasInWishlist);
  }

  async function saveToggle(productId: string, wasInWishlist: boolean) {
    const table = getSupabaseClient().from("wishlist");
    const { error } = wasInWishlist
      ? await table.delete().eq("product_id", productId)
      : await table.insert({ product_id: productId });

    if (!error) return;

    console.error("Unable to save the wishlist change:", error);
    setWishlistIds((currentIds) =>
      wasInWishlist
        ? currentIds.includes(productId)
          ? currentIds
          : [...currentIds, productId]
        : currentIds.filter((id) => id !== productId),
    );
    showWishlistToast(
      "We couldn’t update your wishlist. Check your internet connection and try again.",
      true,
    );
  }

  // put the list and toggle button into the box
  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        toggleWishlist,
        toastMessage,
        toastIsError,
        showWishlistToast,
        persistence,
      }}
    >
      {/* everything between the WishlistProvider tags can open or access the box */}
      {children}
    </WishlistContext.Provider>
  );
}

// the shortcut a screen uses to open the box
export function useWishlist() {
  // open the box and look what's inside
  const context = useContext(WishlistContext);

  // if the box is empty, the screen is outside the provider, so stop with a clear message
  if (!context) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }

  // give the screen the list and the toggle button
  return context;
}
