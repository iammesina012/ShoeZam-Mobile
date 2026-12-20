import { useAuth } from "@/context/AuthContext";
import { useProducts } from "@/context/ProductsContext";
import { FALLBACK_PRODUCT_IMAGE } from "@/data/productImages";
import { getSupabaseClient } from "@/lib/supabase";
import { getColorImage } from "@/utils/productImage";
import { ORDER_COLUMNS, toOrder, type OrderRow } from "@/utils/orderRows";
import type {
  NewOrder,
  Order,
  OrderContextType,
  PersistenceState,
} from "@/types";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const OrderContext = createContext<OrderContextType | undefined>(undefined);

type OrderLoad = { userId: string | null; status: "ready" | "error" };

export function OrderProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const { getProduct } = useProducts();
  const userId = session?.user.id ?? null;
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderLoad, setOrderLoad] = useState<OrderLoad>({
    userId: null,
    status: "ready",
  });
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return;

    let isActive = true;

    async function loadOrders() {
      const { data, error } = await getSupabaseClient()
        .from("orders")
        .select(ORDER_COLUMNS)
        // admins can read everyone's orders (see supabase/admin_orders.sql), but this list
        // is only the signed-in user's own.
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (!isActive) return;

      if (error) {
        console.error("Unable to load the orders from Supabase:", error);
        setOrderLoad({ userId, status: "error" });
        return;
      }

      setOrders(
        (data as OrderRow[]).map((row) => toOrder(row, row.order_items ?? [])),
      );
      setOrderLoad({ userId, status: "ready" });
    }

    void loadOrders();

    return () => {
      isActive = false;
    };
  }, [userId, loadAttempt]);

  // Loading until the orders of the signed-in user have been fetched.
  const orderStatus = !userId
    ? "ready"
    : orderLoad.userId === userId
      ? orderLoad.status
      : "loading";

  const persistence: PersistenceState = {
    status: orderStatus,
    error: orderStatus === "error" ? "load" : null,
    retry: () => {
      setOrderLoad({ userId: null, status: "ready" });
      setLoadAttempt((attempt) => attempt + 1);
    },
  };

  // Fetches the orders again without a loading screen, so a status changed by an admin
  // shows up. If it fails, the orders already on the screen are kept.
  const refreshOrders = useCallback(async () => {
    if (!userId) return;

    const { data, error } = await getSupabaseClient()
      .from("orders")
      .select(ORDER_COLUMNS)
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Unable to refresh the orders from Supabase:", error);
      return;
    }

    setOrders(
      (data as OrderRow[]).map((row) => toOrder(row, row.order_items ?? [])),
    );
  }, [userId]);

  // The database function cancel_order only cancels the user's own order while it is
  // still "placed" (see supabase/cancel_order.sql).
  async function cancelOrder(order: Order) {
    const { error } = await getSupabaseClient().rpc("cancel_order", {
      p_order_id: order.dbId,
    });

    if (error) {
      // for example, an admin already moved it on: show its real status.
      await refreshOrders();
      throw error;
    }

    setOrders((currentOrders) =>
      currentOrders.map((item) =>
        item.dbId === order.dbId ? { ...item, status: "cancelled" } : item,
      ),
    );
  }

  // Placing an order is done by the database function place_order, which saves
  // the order and its items together. It throws if that fails.
  async function createOrder(order: NewOrder) {
    const { data, error } = await getSupabaseClient().rpc("place_order", {
      p_payment_method: order.paymentMethod,
      p_items: order.items.map((item) => ({
        product_id: item.productId,
        product_name: item.productName,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
        unit_price: item.unitPrice,
      })),
      p_shipping: {
        full_name: order.shippingAddress.fullName,
        phone_number: order.shippingAddress.phoneNumber,
        address_line1: order.shippingAddress.addressLine1,
        address_line2: order.shippingAddress.addressLine2,
        barangay: order.shippingAddress.barangay,
        city: order.shippingAddress.city,
        province: order.shippingAddress.province,
        postal_code: order.shippingAddress.postalCode,
      },
    });

    if (error) throw error;

    const newOrder = toOrder(
      data as OrderRow,
      order.items.map((item) => ({
        product_id: item.productId,
        product_name: item.productName,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
        unit_price: item.unitPrice,
      })),
    );

    setOrders((currentOrders) => [newOrder, ...currentOrders]);
  }

  // An item only stores its product id, so its picture is looked up here every time, not
  // when the order is loaded. That way it is right even when the products finish loading
  // after the orders. A product that is hidden or deleted shows the fallback picture.
  const ordersWithImages = orders.map((order) => ({
    ...order,
    items: order.items.map((item) => {
      const product = getProduct(item.productId);

      return {
        ...item,
        image: product
          ? getColorImage(product, item.color)
          : FALLBACK_PRODUCT_IMAGE,
      };
    }),
  }));

  return (
    <OrderContext.Provider
      value={{
        orders: ordersWithImages,
        createOrder,
        refreshOrders,
        cancelOrder,
        persistence,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);

  if (!context) {
    throw new Error("useOrders must be used within OrderProvider");
  }

  return context;
}
