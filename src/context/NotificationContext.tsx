import { useAuth } from "@/context/AuthContext";
import { getSupabaseClient } from "@/lib/supabase";
import type { AppNotification, OrderStatus } from "@/types";
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

type NotificationContextType = {
  notifications: AppNotification[];
  unreadCount: number;
  // true when the last load failed.
  loadFailed: boolean;
  isLoading: boolean;
  refreshNotifications: () => Promise<void>;
  // marks the given notifications as read.
  markAsRead: (ids: string[]) => Promise<void>;
};

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined,
);

type NotificationRow = {
  id: string;
  order_id: string;
  status: OrderStatus;
  is_read: boolean;
  created_at: string;
};

type NotificationLoad = {
  userId: string | null;
  items: AppNotification[];
  failed: boolean;
};

// The order updates of the signed-in user. The database creates them by itself
// (see supabase/notifications.sql). This does not block the app while it loads:
// only the bell and the Notifications screen use it, and they load it when
// Home or that screen is opened.
export function NotificationProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [load, setLoad] = useState<NotificationLoad>({
    userId: null,
    items: [],
    failed: false,
  });

  const refreshNotifications = useCallback(async () => {
    if (!userId) return;

    const { data, error } = await getSupabaseClient()
      .from("notifications")
      .select("id, order_id, status, is_read, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      // the database keeps only this many, see supabase/notifications.sql.
      .limit(20);

    if (error) {
      console.error("Unable to load the notifications from Supabase:", error);
      // keep what is already on the screen.
      setLoad((current) => ({
        userId,
        items: current.userId === userId ? current.items : [],
        failed: true,
      }));
      return;
    }

    setLoad({
      userId,
      failed: false,
      items: (data as NotificationRow[]).map((row) => ({
        id: row.id,
        orderDbId: row.order_id,
        status: row.status,
        isRead: row.is_read,
        date: row.created_at,
      })),
    });
  }, [userId]);

  // never show another account's notifications after signing in as someone else.
  const isCurrentUser = load.userId === userId;
  const notifications = isCurrentUser ? load.items : [];

  async function markAsRead(ids: string[]) {
    if (ids.length === 0) return;

    const { error } = await getSupabaseClient()
      .from("notifications")
      .update({ is_read: true })
      .in("id", ids);

    // if saving fails they simply stay unread.
    if (error) {
      console.error("Unable to mark the notifications as read:", error);
      return;
    }

    setLoad((current) => ({
      ...current,
      items: current.items.map((item) =>
        ids.includes(item.id) ? { ...item, isRead: true } : item,
      ),
    }));
  }

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount: notifications.filter((item) => !item.isRead).length,
        loadFailed: isCurrentUser && load.failed,
        isLoading: Boolean(userId) && !isCurrentUser,
        refreshNotifications,
        markAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error("useNotifications must be used within NotificationProvider");
  }

  return context;
}
