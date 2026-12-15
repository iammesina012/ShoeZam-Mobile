import { useAuth } from "@/context/AuthContext";
import { useProducts } from "@/context/ProductsContext";
import { FALLBACK_PRODUCT_IMAGE } from "@/data/productImages";
import { getSupabaseClient } from "@/lib/supabase";
import type {
  NewOrder,
  Order,
  OrderContextType,
  OrderStatus,
  PersistenceState,
} from "@/types";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const OrderContext = createContext<OrderContextType | undefined>(undefined);

// Rows of the Supabase "orders" and "order_items" tables.
type OrderItemRow = {
  product_id: string;
  product_name: string;
  color: string;
  size: string;
  quantity: number;
  unit_price: number;
};

type OrderRow = {
  id: string;
  status: OrderStatus;
  payment_method: string;
  total: number;
  created_at: string;
  // the address copied into the order; empty for orders placed before it was saved.
  shipping_full_name: string | null;
  shipping_phone_number: string | null;
  shipping_address_line1: string | null;
  shipping_address_line2: string | null;
  shipping_barangay: string | null;
  shipping_city: string | null;
  shipping_province: string | null;
  shipping_postal_code: string | null;
  order_items?: OrderItemRow[];
};

const ORDER_COLUMNS =
  "id, status, payment_method, total, created_at, shipping_full_name, shipping_phone_number, shipping_address_line1, shipping_address_line2, shipping_barangay, shipping_city, shipping_province, shipping_postal_code, order_items(product_id, product_name, color, size, quantity, unit_price)";

// Orders show a short number made from the start of the id, like SZ-3F9A12BC.
function toOrder(row: OrderRow, items: OrderItemRow[]): Order {
  return {
    id: `SZ-${row.id.slice(0, 8).toUpperCase()}`,
    date: row.created_at,
    status: row.status,
    paymentMethod: row.payment_method,
    total: Number(row.total),
    shippingAddress: row.shipping_full_name
      ? {
          fullName: row.shipping_full_name,
          phoneNumber: row.shipping_phone_number ?? "",
          addressLine1: row.shipping_address_line1 ?? "",
          addressLine2: row.shipping_address_line2 ?? "",
          barangay: row.shipping_barangay ?? "",
          city: row.shipping_city ?? "",
          province: row.shipping_province ?? "",
          postalCode: row.shipping_postal_code ?? "",
        }
      : null,
    items: items.map((item) => ({
      productId: item.product_id,
      productName: item.product_name,
      // the real picture is filled in when the orders are shared, see ordersWithImages.
      image: FALLBACK_PRODUCT_IMAGE,
      color: item.color,
      size: item.size,
      quantity: item.quantity,
      unitPrice: Number(item.unit_price),
    })),
  };
}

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
    items: order.items.map((item) => ({
      ...item,
      image: getProduct(item.productId)?.image ?? FALLBACK_PRODUCT_IMAGE,
    })),
  }));

  return (
    <OrderContext.Provider
      value={{ orders: ordersWithImages, createOrder, persistence }}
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
