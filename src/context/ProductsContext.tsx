import { useAuth } from "@/context/AuthContext";
import {
  BUNDLED_PRODUCT_IMAGES,
  FALLBACK_PRODUCT_IMAGE,
} from "@/data/productImages";
import { getSupabaseClient } from "@/lib/supabase";
import type {
  PersistenceState,
  Product,
  ProductInput,
  ProductPictureFile,
  ProductsContextType,
} from "@/types";
import { Platform } from "react-native";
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
  is_hidden: boolean;
};

const PRODUCT_BUCKET = "products";

const PRODUCT_COLUMNS =
  "id, name, brand, price, description, colors, sizes, image_url, is_hidden";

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

  // an admin also receives hidden products from the database, so they are left out here.
  const products = allProducts.filter((product) => !product.isHidden);

  // Uploads a picture file as it is and returns its public address.
  async function uploadPicture(picture: ProductPictureFile) {
    const client = getSupabaseClient();
    const extension = picture.mimeType.split("/")[1].replace("jpeg", "jpg");
    // a new name each time, so the picture of an old order is never replaced.
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;

    // on the web the file is read from its address; on the phone the file is sent as a
    // form field, which is the way React Native uploads a file without reading it first.
    let body: Blob | FormData;

    if (Platform.OS === "web") {
      body = await (await fetch(picture.uri)).blob();
    } else {
      body = new FormData();
      body.append("file", {
        uri: picture.uri,
        name: path,
        type: picture.mimeType,
      } as unknown as Blob);
    }

    const { error } = await client.storage
      .from(PRODUCT_BUCKET)
      .upload(path, body, { contentType: picture.mimeType });

    if (error) throw error;

    return client.storage.from(PRODUCT_BUCKET).getPublicUrl(path).data.publicUrl;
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
      ? await uploadPicture(input.picture)
      : null;

    const { data, error } = await getSupabaseClient()
      .from("products")
      .insert({ ...toRow(input), image_url: imageUrl })
      .select(PRODUCT_COLUMNS)
      .single();

    if (error) throw error;

    setAllProducts((current) => [...current, toProduct(data as ProductRow)]);
  }

  async function updateProduct(productId: string, input: ProductInput) {
    const newImageUrl = input.picture
      ? await uploadPicture(input.picture)
      : null;

    const { data, error } = await getSupabaseClient()
      .from("products")
      .update({ ...toRow(input), ...(newImageUrl ? { image_url: newImageUrl } : {}) })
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
        getProduct,
        persistence,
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
