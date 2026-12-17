import type { ImageSourcePropType } from "react-native";
import type { ShippingAddressInput } from "./address";
import type { PersistenceState } from "./persistence";

export type OrderStatus =
  | "placed"
  | "processing"
  | "shipping"
  | "delivered"
  | "cancelled";

export type OrderItem = {
  productId: string;
  productName: string;
  image: ImageSourcePropType;
  color: string;
  size: string;
  quantity: number;
  unitPrice: number;
};

export type Order = {
  // the id in the database. `id` below is the short number shown to people.
  dbId: string;
  id: string;
  date: string;
  status: OrderStatus;
  paymentMethod: string;
  items: OrderItem[];
  total: number;
  // the address the order was sent to; empty for orders placed before it was saved.
  shippingAddress: ShippingAddressInput | null;
};

export type NewOrder = Pick<Order, "paymentMethod" | "items" | "total"> & {
  shippingAddress: ShippingAddressInput;
};

export type OrderContextType = {
  orders: Order[];
  // saves the order to Supabase; throws if the save fails.
  createOrder: (order: NewOrder) => Promise<void>;
  // loads the latest orders (and their status) in the background.
  refreshOrders: () => Promise<void>;
  // cancels an order that is still "placed"; throws if that is not possible.
  cancelOrder: (order: Order) => Promise<void>;
  persistence: PersistenceState;
};
