import AdminOrderRow from "@/components/AdminOrderRow";
import CheckoutHeader from "@/components/CheckoutHeader";
import EmptyState from "@/components/EmptyState";
import { useAdminOrders } from "@/context/AdminOrdersContext";
import { styles } from "@/styles/admin.styles";
import { COLORS } from "@/theme/colors";
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback } from "react";
import { ActivityIndicator, FlatList, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Lists the orders of all customers, newest first, and opens the order screen.
export default function AdminOrders() {
  const { orders, status, retry, refresh } = useAdminOrders();

  // show new orders and cancellations each time this screen is opened.
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <StatusBar style="dark" />
      <CheckoutHeader title="Orders" onBackPress={() => router.replace("/admin")} />

      {status === "loading" ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={COLORS.accent} />
      ) : status === "error" ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="We couldn't load the orders"
          message="Check your internet connection and try again."
          actionLabel="Try Again"
          onAction={retry}
        />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(order) => order.dbId}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <Text style={styles.totalText}>Total Orders ({orders.length})</Text>
          }
          ListEmptyComponent={
            <EmptyState
              icon="receipt-outline"
              title="No orders yet"
              message="Orders from customers will show up here."
            />
          }
          renderItem={({ item: order }) => <AdminOrderRow order={order} />}
        />
      )}
    </SafeAreaView>
  );
}
