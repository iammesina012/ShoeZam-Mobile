import { COLORS } from "@/theme/colors";
import type { OrderStatus } from "@/types";

// The badge colors and the word shown for each order status.
export const STATUS_STYLES: Record<
  OrderStatus,
  { backgroundColor: string; color: string; label: string }
> = {
  placed: { backgroundColor: "#FFF4E5", color: "#A15C00", label: "Placed" },
  processing: {
    backgroundColor: "#EAF2FF",
    color: "#2459A6",
    label: "Processing",
  },
  shipping: {
    backgroundColor: "#EDEBFF",
    color: "#5B4BA6",
    label: "Shipping",
  },
  delivered: {
    backgroundColor: "#E8F5E9",
    color: "#2E7D32",
    label: "Delivered",
  },
  cancelled: {
    backgroundColor: "#FDECEC",
    color: COLORS.accent,
    label: "Cancelled",
  },
};

// The statuses in the order an order moves through them.
export const ORDER_STATUSES: OrderStatus[] = [
  "placed",
  "processing",
  "shipping",
  "delivered",
  "cancelled",
];

// "Dec. 13, 2026" style date used on the order card and the order details screen.
export function formatOrderDate(date: string) {
  return new Date(date)
    .toLocaleDateString("en-PH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
    .replace(" ", ". ");
}

// "3:05 PM" style time.
export function formatOrderTime(date: string) {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
