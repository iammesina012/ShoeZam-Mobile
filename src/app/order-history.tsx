import CheckoutHeader from "@/components/CheckoutHeader";
import EmptyState from "@/components/EmptyState";
import OrderCard from "@/components/OrderCard";
import { useRefreshControl } from "@/hooks/useRefreshControl";
import { useOrders } from "@/context/OrderContext";
import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createStyles } from "@/styles/order-history.styles";
import { useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

export default function OrderHistory() {
  const styles = useThemedStyles(createStyles);
  const { orders, refreshOrders } = useOrders();

  const refreshControl = useRefreshControl(refreshOrders);

  // load the latest status each time this screen is opened.
  useFocusEffect(
    useCallback(() => {
      void refreshOrders();
    }, [refreshOrders]),
  );

  return (
    <SafeAreaView style={styles.screen}>
      <ThemedStatusBar />
      <CheckoutHeader
        title="Order History"
        // dismissTo slides back like other screens; replace would slide forward.
        onBackPress={() => router.dismissTo("/tabs/account")}
      />

      {/* scrollable even when empty, so it can still be pulled down. */}
      <ScrollView
        contentContainerStyle={[styles.listContent, { flexGrow: 1 }]}
        refreshControl={refreshControl}
        showsVerticalScrollIndicator={false}
      >
        {orders.length > 0 ? (
          orders.map((order) => <OrderCard key={order.id} order={order} />)
        ) : (
          <EmptyState
            icon="receipt-outline"
            title="No orders yet"
            message="Your orders will appear here."
            actionLabel="Continue Shopping"
            onAction={() => router.dismissTo("/tabs")}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
