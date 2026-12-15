import { useAuth } from "@/context/AuthContext";
import {
  BUNDLED_PRODUCT_IMAGES,
  FALLBACK_PRODUCT_IMAGE,
} from "@/data/productImages";
import { getSupabaseClient } from "@/lib/supabase";
import type {
  PersistenceState,
  Product,
  ProductsContextType,
} from "@/types";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const ProductsContext = createContext<ProductsContextType | undefined>(
  undefined,
);

// A row of the Supabase "products" table.
type ProductRow = {
  id: string;
  name: string;
  brand: string;
  price: number | string;
  description: string;
  colors: unknown;
  sizes: string[];
  image_url: string | null;
};

const PRODUCT_COLUMNS =
  "id, name, brand, price, description, colors, sizes, image_url";

// The colors are saved as json, so each one is checked before it is used.
function toColors(value: unknown): Product["colors"] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((color) =>
    typeof color?.name === "string" && typeof color?.swatch === "string"
      ? [{ name: color.name, swatch: color.swatch }]
      : [],
  );
}

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    price: Number(row.price),
    description: row.description,
    // the uploaded picture first, then the one built into the app.
    image: row.image_url
      ? { uri: row.image_url }
      : (BUNDLED_PRODUCT_IMAGES[row.id] ?? FALLBACK_PRODUCT_IMAGE),
    colors: toColors(row.colors),
    sizes: row.sizes ?? [],
  };
}

type ProductsLoad = { userId: string | null; status: "ready" | "error" };

export function ProductsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoad, setProductsLoad] = useState<ProductsLoad>({
    userId: null,
    status: "ready",
  });
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return;

    let isActive = true;

    async function loadProducts() {
      // the database only returns the products this person may see.
      const { data, error } = await getSupabaseClient()
        .from("products")
        .select(PRODUCT_COLUMNS)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true });

      if (!isActive) return;

      if (error) {
        console.error("Unable to load the products from Supabase:", error);
        setProductsLoad({ userId, status: "error" });
        return;
      }

      setProducts((data as ProductRow[]).map(toProduct));
      setProductsLoad({ userId, status: "ready" });
    }

    void loadProducts();

    return () => {
      isActive = false;
    };
  }, [userId, loadAttempt]);

  // Loading until the products have been fetched for the signed-in user.
  const productsStatus = !userId
    ? "ready"
    : productsLoad.userId === userId
      ? productsLoad.status
      : "loading";

  const persistence: PersistenceState = {
    status: productsStatus,
    error: productsStatus === "error" ? "load" : null,
    retry: () => {
      setProductsLoad({ userId: null, status: "ready" });
      setLoadAttempt((attempt) => attempt + 1);
    },
  };

  function getProduct(productId: string) {
    return products.find((product) => product.id === productId);
  }

  return (
    <ProductsContext.Provider value={{ products, getProduct, persistence }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);

  if (!context) {
    throw new Error("useProducts must be used within ProductsProvider");
  }

  return context;
}
