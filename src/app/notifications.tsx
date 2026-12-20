import CheckoutHeader from "@/components/CheckoutHeader";
import EmptyState from "@/components/EmptyState";
import { useNotifications } from "@/context/NotificationContext";
import { useOrders } from "@/context/OrderContext";
import { useRefreshControl } from "@/hooks/useRefreshControl";
import { createStyles } from "@/styles/notifications.styles";
import type { AppNotification, OrderStatus } from "@/types";
import {
  formatOrderDate,
  formatOrderTime,
  getStatusStyles,
} from "@/utils/order";
import { formatOrderNumber } from "@/utils/orderRows";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState, type ComponentProps } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

// What happened to the order, and the icon shown beside it.
const UPDATES: Record<
  OrderStatus,
  { icon: ComponentProps<typeof Ionicons>["name"]; text: string }
> = {
  placed: { icon: "receipt-outline", text: "was placed" },
  processing: { icon: "time-outline", text: "is being processed" },
  shipping: { icon: "car-outline", text: "has been shipped" },
  delivered: { icon: "checkmark-circle-outline", text: "was delivered" },
  cancelled: { icon: "close-circle-outline", text: "was cancelled" },
};

// how many are shown until "See all" is tapped.
const PREVIEW_COUNT = 10;

export default function Notifications() {
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [showAll, setShowAll] = useState(false);
  const {
    notifications,
    unreadCount,
    loadFailed,
    isLoading,
    refreshNotifications,
    markAsRead,
  } = useNotifications();
  const { refreshOrders } = useOrders();

  const refreshControl = useRefreshControl(() =>
    Promise.all([refreshNotifications(), refreshOrders()]),
  );

  // load the latest updates (and orders, so tapping one can open it).
  useFocusEffect(
    useCallback(() => {
      void refreshNotifications();
      void refreshOrders();
    }, [refreshNotifications, refreshOrders]),
  );

  function openNotification(notification: AppNotification) {
    if (!notification.isRead) void markAsRead([notification.id]);
    router.push({
      pathname: "/order-details",
      params: { id: formatOrderNumber(notification.orderDbId) },
    });
  }

  function renderContent() {
    const shown = showAll
      ? notifications
      : notifications.slice(0, PREVIEW_COUNT);

    if (notifications.length > 0) {
      return (
        <>
          {/* stays on the screen (faded) when everything is read, so the tap visibly did something. */}
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{ disabled: unreadCount === 0 }}
            activeOpacity={0.6}
            disabled={unreadCount === 0}
            onPress={() =>
              void markAsRead(
                notifications
                  .filter((item) => !item.isRead)
                  .map((item) => item.id),
              )
            }
            style={[styles.markAll, unreadCount === 0 && styles.markAllDisabled]}
          >
            <Ionicons
              name="checkmark-done-outline"
              size={16}
              color={colors.accent}
            />
            <Text style={styles.markAllText}>Mark all as read</Text>
          </TouchableOpacity>

          {shown.map((notification) => {
            const update = UPDATES[notification.status];
            const badge = getStatusStyles(isDark)[notification.status];
            const message = `Your order ${formatOrderNumber(notification.orderDbId)} ${update.text}.`;

            return (
              <Pressable
                key={notification.id}
                accessibilityRole="button"
                accessibilityLabel={`${notification.isRead ? "" : "Unread. "}${message}`}
                onPress={() => openNotification(notification)}
                style={[styles.card, !notification.isRead && styles.unreadCard]}
              >
                <View
                  style={[
                    styles.icon,
                    { backgroundColor: badge.backgroundColor },
                  ]}
                >
                  <Ionicons name={update.icon} size={22} color={badge.color} />
                </View>
                <View style={styles.body}>
                  <Text
                    style={[
                      styles.message,
                      !notification.isRead && styles.unreadMessage,
                    ]}
                  >
                    {message}
                  </Text>
                  <Text style={styles.date}>
                    {formatOrderDate(notification.date)} ·{" "}
                    {formatOrderTime(notification.date)}
                  </Text>
                </View>
                {notification.isRead ? null : <View style={styles.dot} />}
              </Pressable>
            );
          })}

          {notifications.length > PREVIEW_COUNT ? (
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.6}
              onPress={() => setShowAll((current) => !current)}
              style={styles.seeAll}
            >
              <Text style={styles.seeAllText}>
                {showAll ? "See less" : "See all"}
              </Text>
            </TouchableOpacity>
          ) : null}
        </>
      );
    }

    if (isLoading) return <ActivityIndicator color={colors.accent} />;

    if (loadFailed) {
      return (
        <EmptyState
          icon="cloud-offline-outline"
          title="Couldn’t load notifications"
          message="Check your internet connection and try again."
          actionLabel="Try Again"
          onAction={() => void refreshNotifications()}
        />
      );
    }

    return (
      <EmptyState
        icon="notifications-outline"
        title="No notifications yet"
        message="Updates about your orders will appear here."
      />
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ThemedStatusBar />
      <CheckoutHeader title="Notifications" onBackPress={() => router.back()} />
      {/* scrollable even when empty, so it can still be pulled down. */}
      <ScrollView
        contentContainerStyle={[styles.listContent, { flexGrow: 1 }]}
        refreshControl={refreshControl}
        showsVerticalScrollIndicator={false}
      >
        {renderContent()}
      </ScrollView>
    </SafeAreaView>
  );
}
