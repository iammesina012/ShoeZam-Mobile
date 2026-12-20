import { useProducts } from "@/context/ProductsContext";
import { FALLBACK_PRODUCT_IMAGE } from "@/data/productImages";
import { getSupabaseClient } from "@/lib/supabase";
import { getColorImage } from "@/utils/productImage";
import type { Order, OrderStatus } from "@/types";
import { ORDER_COLUMNS, toOrder, type OrderRow } from "@/utils/orderRows";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type AdminOrdersContextType = {
  // every customer's orders, newest first.
  orders: Order[];
  status: "loading" | "ready" | "error";
  retry: () => void;
  // loads the latest orders in the background, without a loading screen.
  refresh: () => Promise<void>;
  // saves the new status to Supabase. Returns "changed" and saves nothing when the
  // order no longer has the status shown on screen; throws if the save fails.
  updateStatus: (
    order: Order,
    status: OrderStatus,
  ) => Promise<"saved" | "changed">;
};

const AdminOrdersContext = createContext<AdminOrdersContextType | undefined>(
  undefined,
);

// Used only inside the admin folder. The database lets admins read all orders and change
// their status (see supabase/admin_orders.sql); for anyone else it returns nothing.
export function AdminOrdersProvider({ children }: { children: ReactNode }) {
  const { allProducts } = useProducts();
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<AdminOrdersContextType["status"]>("loading");
  const [loadAttempt, setLoadAttempt] = useState(0);

  // if this fails, the orders already on the screen are kept.
  const refresh = useCallback(async () => {
    const { data, error } = await getSupabaseClient()
      .from("orders")
      .select(ORDER_COLUMNS)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Unable to load all orders from Supabase:", error);
      return;
    }

    setOrders(
      (data as OrderRow[]).map((row) => toOrder(row, row.order_items ?? [])),
    );
    setStatus("ready");
  }, []);

  useEffect(() => {
    let isActive = true;

    async function loadOrders() {
      const { data, error } = await getSupabaseClient()
        .from("orders")
        .select(ORDER_COLUMNS)
        .order("created_at", { ascending: false });

      if (!isActive) return;

      if (error) {
        console.error("Unable to load all orders from Supabase:", error);
        setStatus("error");
        return;
      }

      setOrders(
        (data as OrderRow[]).map((row) => toOrder(row, row.order_items ?? [])),
      );
      setStatus("ready");
    }

    void loadOrders();

    return () => {
      isActive = false;
    };
  }, [loadAttempt]);

  async function updateStatus(order: Order, newStatus: OrderStatus) {
    // only update if the status is still the one on screen, so a customer's
    // cancellation is never overwritten.
    const { data, error } = await getSupabaseClient()
      .from("orders")
      .update({ status: newStatus })
      .eq("id", order.dbId)
      .eq("status", order.status)
      .select("id");

    if (error) throw error;

    if (data.length === 0) {
      await refresh();
      return "changed";
    }

    setOrders((current) =>
      current.map((item) =>
        item.dbId === order.dbId ? { ...item, status: newStatus } : item,
      ),
    );
    return "saved";
  }

  // pictures are looked up here, like for the customer orders. Admins also get the
  // hidden products, so every picture that still exists is found.
  const ordersWithImages = orders.map((order) => ({
    ...order,
    items: order.items.map((item) => {
      const product = allProducts.find((shoe) => shoe.id === item.productId);

      return {
        ...item,
        image: product
          ? getColorImage(product, item.color)
          : FALLBACK_PRODUCT_IMAGE,
      };
    }),
  }));

  return (
    <AdminOrdersContext.Provider
      value={{
        orders: ordersWithImages,
        status,
        retry: () => {
          setStatus("loading");
          setLoadAttempt((attempt) => attempt + 1);
        },
        updateStatus,
        refresh,
      }}
    >
      {children}
    </AdminOrdersContext.Provider>
  );
}

export function useAdminOrders() {
  const context = useContext(AdminOrdersContext);

  if (!context) {
    throw new Error("useAdminOrders must be used within AdminOrdersProvider");
  }

  return context;
}
