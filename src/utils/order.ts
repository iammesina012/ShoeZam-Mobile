import { COLORS } from "@/theme/colors";
import type { OrderStatus } from "@/types";

type StatusStyles = Record<
  OrderStatus,
  { backgroundColor: string; color: string; label: string }
>;

// The badge colors and the word shown for each order status.
export const STATUS_STYLES: StatusStyles = {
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

// The same badges on dark screens: deep backgrounds with bright words.
const DARK_STATUS_STYLES: StatusStyles = {
  placed: { backgroundColor: "#3A2A12", color: "#FFB74D", label: "Placed" },
  processing: { backgroundColor: "#14263D", color: "#7FB2FF", label: "Processing" },
  shipping: { backgroundColor: "#262042", color: "#B7A8F5", label: "Shipping" },
  delivered: { backgroundColor: "#15301A", color: "#7DD181", label: "Delivered" },
  cancelled: { backgroundColor: "#3A1A1C", color: "#FF8A8F", label: "Cancelled" },
};

export function getStatusStyles(isDark: boolean) {
  return isDark ? DARK_STATUS_STYLES : STATUS_STYLES;
}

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
