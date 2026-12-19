import CheckoutHeader from "@/components/CheckoutHeader";
import EmptyState from "@/components/EmptyState";
import OrderCard from "@/components/OrderCard";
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
        onBackPress={() => router.replace("/tabs/account")}
      />

      {orders.length > 0 ? (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </ScrollView>
      ) : (
        <EmptyState
          icon="receipt-outline"
          title="No orders yet"
          message="Your orders will appear here."
          actionLabel="Continue Shopping"
          onAction={() => router.replace("/tabs")}
        />
      )}
    </SafeAreaView>
  );
}
