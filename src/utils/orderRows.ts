import { FALLBACK_PRODUCT_IMAGE } from "@/data/productImages";
import type { Order, OrderStatus } from "@/types";

// Rows of the Supabase "orders" and "order_items" tables.
export type OrderItemRow = {
  product_id: string;
  product_name: string;
  color: string;
  size: string;
  quantity: number;
  unit_price: number;
};

export type OrderRow = {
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

export const ORDER_COLUMNS =
  "id, status, payment_method, total, created_at, shipping_full_name, shipping_phone_number, shipping_address_line1, shipping_address_line2, shipping_barangay, shipping_city, shipping_province, shipping_postal_code, order_items(product_id, product_name, color, size, quantity, unit_price)";

// Orders show a short number made from the start of the id, like SZ-3F9A12BC.
export function formatOrderNumber(dbId: string) {
  return `SZ-${dbId.slice(0, 8).toUpperCase()}`;
}

export function toOrder(row: OrderRow, items: OrderItemRow[]): Order {
  return {
    dbId: row.id,
    id: formatOrderNumber(row.id),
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
