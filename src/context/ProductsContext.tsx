import { useAuth } from "@/context/AuthContext";
import { FALLBACK_PRODUCT_IMAGE } from "@/data/productImages";
import { uploadImage } from "@/lib/storage";
import { getSupabaseClient } from "@/lib/supabase";
import type {
  PersistenceState,
  Product,
  ProductInput,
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
  color_images: Product["colorImages"] | null;
  sizes: string[];
  image_url: string | null;
  is_hidden: boolean;
};

const PRODUCT_COLUMNS =
  "id, name, brand, price, description, colors, color_images, sizes, image_url, is_hidden";

// The colors are saved as json. A color is a name; older rows also had a swatch code,
// which is no longer used, so only the name is read from those.
function toColors(value: unknown): Product["colors"] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((color) => {
    const name = typeof color === "string" ? color : color?.name;

    return typeof name === "string" && name.trim() ? [name.trim()] : [];
  });
}

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    price: Number(row.price),
    description: row.description,
    isHidden: row.is_hidden,
    image: row.image_url ? { uri: row.image_url } : FALLBACK_PRODUCT_IMAGE,
    colors: toColors(row.colors),
    colorImages: row.color_images ?? {},
    sizes: row.sizes ?? [],
  };
}

type ProductsLoad = { userId: string | null; status: "ready" | "error" };

export function ProductsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  // everything the database returned. Customers only get visible products from it.
  const [allProducts, setAllProducts] = useState<Product[]>([]);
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

      setAllProducts((data as ProductRow[]).map(toProduct));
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

  // Fetches again without covering the screen. A failed try keeps the old list.
  async function refresh() {
    if (!userId) return;

    const { data, error } = await getSupabaseClient()
      .from("products")
      .select(PRODUCT_COLUMNS)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true });

    if (error) {
      console.error("Unable to refresh the products:", error);
      return;
    }

    setAllProducts((data as ProductRow[]).map(toProduct));
    setProductsLoad({ userId, status: "ready" });
  }

  // an admin also receives hidden products from the database, so they are left out here.
  const products = allProducts.filter((product) => !product.isHidden);

  // uploads the newly chosen color pictures, and drops those of removed colors.
  async function saveColorImages(input: ProductInput) {
    const colorImages: Product["colorImages"] = {};

    for (const color of input.colors) {
      const picture = input.colorPictures[color];
      const url = picture
        ? await uploadImage("products", picture)
        : input.colorImages[color];

      if (url) colorImages[color] = url;
    }

    return colorImages;
  }

  // the database refuses these for anyone who is not an admin (see supabase/products.sql).
  function toRow(input: ProductInput) {
    return {
      name: input.name,
      brand: input.brand,
      price: input.price,
      description: input.description,
      colors: input.colors,
      sizes: input.sizes,
      is_hidden: input.isHidden,
    };
  }

  async function addProduct(input: ProductInput) {
    const imageUrl = input.picture
      ? await uploadImage("products", input.picture)
      : null;

    const { data, error } = await getSupabaseClient()
      .from("products")
      .insert({
        ...toRow(input),
        image_url: imageUrl,
        color_images: await saveColorImages(input),
      })
      .select(PRODUCT_COLUMNS)
      .single();

    if (error) throw error;

    setAllProducts((current) => [...current, toProduct(data as ProductRow)]);
  }

  async function updateProduct(productId: string, input: ProductInput) {
    const newImageUrl = input.picture
      ? await uploadImage("products", input.picture)
      : null;

    const { data, error } = await getSupabaseClient()
      .from("products")
      .update({
        ...toRow(input),
        color_images: await saveColorImages(input),
        ...(newImageUrl ? { image_url: newImageUrl } : {}),
      })
      .eq("id", productId)
      .select(PRODUCT_COLUMNS)
      .single();

    if (error) throw error;

    const savedProduct = toProduct(data as ProductRow);

    setAllProducts((current) =>
      current.map((product) => (product.id === productId ? savedProduct : product)),
    );
  }

  async function deleteProduct(productId: string) {
    const { error } = await getSupabaseClient()
      .from("products")
      .delete()
      .eq("id", productId);

    if (error) throw error;

    setAllProducts((current) =>
      current.filter((product) => product.id !== productId),
    );
  }

  function renameProductBrand(oldName: string, newName: string) {
    setAllProducts((current) =>
      current.map((product) =>
        product.brand === oldName ? { ...product, brand: newName } : product,
      ),
    );
  }

  function getProduct(productId: string) {
    return products.find((product) => product.id === productId);
  }

  return (
    <ProductsContext.Provider value={{
        products,
        allProducts,
        addProduct,
        updateProduct,
        deleteProduct,
        renameProductBrand,
        getProduct,
        persistence,
        refresh,
      }}>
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
