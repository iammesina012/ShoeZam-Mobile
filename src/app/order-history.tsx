import CheckoutHeader from "@/components/CheckoutHeader";
import EmptyState from "@/components/EmptyState";
import OrderCard from "@/components/OrderCard";
import { useOrders } from "@/context/OrderContext";
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback } from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from "@/styles/order-history.styles";

export default function OrderHistory() {
  const { orders, refreshOrders } = useOrders();

  // load the latest status each time this screen is opened.
  useFocusEffect(
    useCallback(() => {
      void refreshOrders();
    }, [refreshOrders]),
  );

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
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
