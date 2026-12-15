import CheckoutHeader from "@/components/CheckoutHeader";
import EmptyState from "@/components/EmptyState";
import { useAdminOrders } from "@/context/AdminOrdersContext";
import { orderStyles, styles } from "@/styles/admin.styles";
import { COLORS } from "@/theme/colors";
import { formatCurrency } from "@/utils/money";
import { formatOrderDate, STATUS_STYLES } from "@/utils/order";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Lists the orders of all customers, newest first, and opens the order screen.
export default function AdminOrders() {
  const { orders, status, retry } = useAdminOrders();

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
          renderItem={({ item: order }) => {
            const statusStyle = STATUS_STYLES[order.status];

            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Order ${order.id}, ${statusStyle.label}`}
                style={styles.productRow}
                onPress={() =>
                  router.push({
                    pathname: "/admin/order",
                    params: { id: order.dbId },
                  })
                }
              >
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>Order #{order.id}</Text>
                  <Text numberOfLines={1} style={styles.productMeta}>
                    {order.shippingAddress?.fullName ?? "Unknown customer"} ·{" "}
                    {formatOrderDate(order.date)}
                  </Text>
                  <View
                    style={[
                      orderStyles.badge,
                      { backgroundColor: statusStyle.backgroundColor },
                    ]}
                  >
                    <Text style={[orderStyles.badgeText, { color: statusStyle.color }]}>
                      {statusStyle.label}
                    </Text>
                  </View>
                </View>
                <Text style={orderStyles.total}>{formatCurrency(order.total)}</Text>
                <Ionicons name="chevron-forward" size={20} color={COLORS.secondary} />
              </Pressable>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}
