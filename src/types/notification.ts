import type { OrderStatus } from "./order";

// One order update: the order was placed or its status changed.
export type AppNotification = {
  id: string;
  // the order's id in the database, not the short number shown to people.
  orderDbId: string;
  status: OrderStatus;
  isRead: boolean;
  date: string;
};
