import { useAuth } from "@/context/AuthContext";
import { useProducts } from "@/context/ProductsContext";
import { uploadImage } from "@/lib/storage";
import { getSupabaseClient } from "@/lib/supabase";
import type {
  Brand,
  BrandInput,
  BrandsContextType,
  PersistenceState,
} from "@/types";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const BrandsContext = createContext<BrandsContextType | undefined>(undefined);

// A row of the Supabase "brands" table.
type BrandRow = {
  id: string;
  name: string;
  logo_url: string | null;
};

const BRAND_COLUMNS = "id, name, logo_url";

function toBrand(row: BrandRow): Brand {
  return {
    id: row.id,
    name: row.name,
    logo: row.logo_url ? { uri: row.logo_url } : null,
  };
}

type BrandsLoad = { userId: string | null; status: "ready" | "error" };

export function BrandsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const { renameProductBrand } = useProducts();
  const userId = session?.user.id ?? null;
  const [brands, setBrands] = useState<Brand[]>([]);
  const [brandsLoad, setBrandsLoad] = useState<BrandsLoad>({
    userId: null,
    status: "ready",
  });
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return;

    let isActive = true;

    async function loadBrands() {
      const { data, error } = await getSupabaseClient()
        .from("brands")
        .select(BRAND_COLUMNS)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true });

      if (!isActive) return;

      if (error) {
        console.error("Unable to load the brands from Supabase:", error);
        setBrandsLoad({ userId, status: "error" });
        return;
      }

      setBrands((data as BrandRow[]).map(toBrand));
      setBrandsLoad({ userId, status: "ready" });
    }

    void loadBrands();

    return () => {
      isActive = false;
    };
  }, [userId, loadAttempt]);

  // Loading until the brands have been fetched for the signed-in user.
  const brandsStatus = !userId
    ? "ready"
    : brandsLoad.userId === userId
      ? brandsLoad.status
      : "loading";

  const persistence: PersistenceState = {
    status: brandsStatus,
    error: brandsStatus === "error" ? "load" : null,
    retry: () => {
      setBrandsLoad({ userId: null, status: "ready" });
      setLoadAttempt((attempt) => attempt + 1);
    },
  };

  // Fetches again without covering the screen. A failed try keeps the old list.
  async function refresh() {
    if (!userId) return;

    const { data, error } = await getSupabaseClient()
      .from("brands")
      .select(BRAND_COLUMNS)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true });

    if (error) {
      console.error("Unable to refresh the brands:", error);
      return;
    }

    setBrands((data as BrandRow[]).map(toBrand));
    setBrandsLoad({ userId, status: "ready" });
  }

  // the database refuses these for anyone who is not an admin (see supabase/brands.sql).
  async function addBrand(input: BrandInput) {
    const logoUrl = input.logo ? await uploadImage("brands", input.logo) : null;

    const { data, error } = await getSupabaseClient()
      .from("brands")
      .insert({ name: input.name, logo_url: logoUrl })
      .select(BRAND_COLUMNS)
      .single();

    if (error) throw error;

    setBrands((current) => [...current, toBrand(data as BrandRow)]);
  }

  async function updateBrand(brandId: string, input: BrandInput) {
    const oldName = brands.find((brand) => brand.id === brandId)?.name;
    const newLogoUrl = input.logo ? await uploadImage("brands", input.logo) : null;

    const { data, error } = await getSupabaseClient()
      .from("brands")
      .update({ name: input.name, ...(newLogoUrl ? { logo_url: newLogoUrl } : {}) })
      .eq("id", brandId)
      .select(BRAND_COLUMNS)
      .single();

    if (error) throw error;

    const savedBrand = toBrand(data as BrandRow);

    setBrands((current) =>
      current.map((brand) => (brand.id === brandId ? savedBrand : brand)),
    );

    // the database renamed the brand on its products too.
    if (oldName && oldName !== savedBrand.name) {
      renameProductBrand(oldName, savedBrand.name);
    }
  }

  // Refused by the database while the brand still has products (error code 23503).
  async function deleteBrand(brandId: string) {
    const { error } = await getSupabaseClient()
      .from("brands")
      .delete()
      .eq("id", brandId);

    if (error) throw error;

    setBrands((current) => current.filter((brand) => brand.id !== brandId));
  }

  return (
    <BrandsContext.Provider
      value={{
        brands,
        addBrand,
        updateBrand,
        deleteBrand,
        persistence,
        refresh,
      }}
    >
      {children}
    </BrandsContext.Provider>
  );
}

export function useBrands() {
  const context = useContext(BrandsContext);

  if (!context) {
    throw new Error("useBrands must be used within BrandsProvider");
  }

  return context;
}
