import AdminOrderRow from "@/components/AdminOrderRow";
import CheckoutHeader from "@/components/CheckoutHeader";
import EmptyState from "@/components/EmptyState";
import { useAdminOrders } from "@/context/AdminOrdersContext";
import { useProducts } from "@/context/ProductsContext";
import { useRefreshControl } from "@/hooks/useRefreshControl";
import { createDashboardStyles, createStyles } from "@/styles/admin.styles";
import { formatCurrency } from "@/utils/money";
import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

const RECENT_ORDERS = 5;

// The start of the admin area: a few numbers and the newest orders.
export default function AdminDashboard() {
  const { colors } = useTheme();
  const dashboardStyles = useThemedStyles(createDashboardStyles);
  const styles = useThemedStyles(createStyles);
  const { orders, status, retry, refresh } = useAdminOrders();
  const { allProducts, refresh: refreshProducts } = useProducts();
  const refreshControl = useRefreshControl(() =>
    Promise.all([refresh(), refreshProducts()]),
  );

  // show new orders and cancellations each time this screen is opened.
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  // cancelled orders were never paid for, so they are not revenue.
  const revenue = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((total, order) => total + order.total, 0);
  const toProcess = orders.filter(
    (order) => order.status === "placed" || order.status === "processing",
  ).length;
  const cards = [
    { label: "Total Revenue", value: formatCurrency(revenue) },
    { label: "Total Orders", value: String(orders.length) },
    { label: "To Process", value: String(toProcess) },
    { label: "Products", value: String(allProducts.length) },
  ];

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
      <CheckoutHeader
        title="Dashboard"
        onBackPress={() => router.dismissTo("/tabs/account")}
      />

      {status === "loading" ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.accent} />
      ) : status === "error" ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="We couldn't load the orders"
          message="Check your internet connection and try again."
          actionLabel="Try Again"
          onAction={retry}
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          refreshControl={refreshControl}
        >
          <Text style={dashboardStyles.title}>Overview</Text>
          <View style={dashboardStyles.cards}>
            {cards.map((card) => (
              <View key={card.label} style={dashboardStyles.card}>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={dashboardStyles.cardValue}
                >
                  {card.value}
                </Text>
                <Text style={dashboardStyles.cardLabel}>{card.label}</Text>
              </View>
            ))}
          </View>

          <Text style={dashboardStyles.title}>Recent Orders</Text>
          {orders.length === 0 ? (
            <Text style={dashboardStyles.cardLabel}>No orders yet.</Text>
          ) : (
            orders
              .slice(0, RECENT_ORDERS)
              .map((order) => <AdminOrderRow key={order.dbId} order={order} />)
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
