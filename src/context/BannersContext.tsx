import { useAuth } from "@/context/AuthContext";
import { uploadImage } from "@/lib/storage";
import { getSupabaseClient } from "@/lib/supabase";
import type { Banner, BannerInput, BannersContextType } from "@/types";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const BannersContext = createContext<BannersContextType | undefined>(undefined);

// A row of the Supabase "banners" table.
type BannerRow = {
  id: string;
  image_url: string;
  product_id: string | null;
};

const BANNER_COLUMNS = "id, image_url, product_id";

function toBanner(row: BannerRow): Banner {
  return { id: row.id, imageUrl: row.image_url, productId: row.product_id };
}

type BannersLoad = { userId: string | null; status: "ready" | "error" };

// The Home banners. Loading them does not block the app.
export function BannersProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [banners, setBanners] = useState<Banner[]>([]);
  const [load, setLoad] = useState<BannersLoad>({
    userId: null,
    status: "ready",
  });
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return;

    let isActive = true;

    async function loadBanners() {
      const { data, error } = await getSupabaseClient()
        .from("banners")
        .select(BANNER_COLUMNS)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true });

      if (!isActive) return;

      if (error) {
        console.error("Unable to load the banners from Supabase:", error);
        setLoad({ userId, status: "error" });
        return;
      }

      setBanners((data as BannerRow[]).map(toBanner));
      setLoad({ userId, status: "ready" });
    }

    void loadBanners();

    return () => {
      isActive = false;
    };
  }, [userId, loadAttempt]);

  const status = load.userId === userId ? load.status : "loading";

  function retry() {
    setLoad({ userId: null, status: "ready" });
    setLoadAttempt((attempt) => attempt + 1);
  }

  // Fetches again without covering the screen. A failed try keeps the old list.
  async function refresh() {
    if (!userId) return;

    const { data, error } = await getSupabaseClient()
      .from("banners")
      .select(BANNER_COLUMNS)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true });

    if (error) {
      console.error("Unable to refresh the banners:", error);
      return;
    }

    setBanners((data as BannerRow[]).map(toBanner));
    setLoad({ userId, status: "ready" });
  }

  // the database refuses these for anyone who is not an admin (see supabase/banners.sql).
  async function addBanner(input: BannerInput) {
    if (!input.picture) throw new Error("A new banner needs a picture.");

    const imageUrl = await uploadImage("banners", input.picture);
    const { data, error } = await getSupabaseClient()
      .from("banners")
      .insert({ image_url: imageUrl, product_id: input.productId })
      .select(BANNER_COLUMNS)
      .single();

    if (error) throw error;

    setBanners((current) => [...current, toBanner(data as BannerRow)]);
  }

  async function updateBanner(bannerId: string, input: BannerInput) {
    const imageUrl = input.picture
      ? await uploadImage("banners", input.picture)
      : null;
    const { data, error } = await getSupabaseClient()
      .from("banners")
      .update({
        product_id: input.productId,
        ...(imageUrl ? { image_url: imageUrl } : {}),
      })
      .eq("id", bannerId)
      .select(BANNER_COLUMNS)
      .single();

    if (error) throw error;

    const savedBanner = toBanner(data as BannerRow);
    setBanners((current) =>
      current.map((banner) => (banner.id === bannerId ? savedBanner : banner)),
    );
  }

  async function deleteBanner(bannerId: string) {
    const { error } = await getSupabaseClient()
      .from("banners")
      .delete()
      .eq("id", bannerId);

    if (error) throw error;

    setBanners((current) => current.filter((banner) => banner.id !== bannerId));
  }

  return (
    <BannersContext.Provider
      value={{
        banners,
        status,
        retry,
        refresh,
        addBanner,
        updateBanner,
        deleteBanner,
      }}
    >
      {children}
    </BannersContext.Provider>
  );
}

export function useBanners() {
  const context = useContext(BannersContext);

  if (!context) {
    throw new Error("useBanners must be used within BannersProvider");
  }

  return context;
}
