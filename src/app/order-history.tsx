import CheckoutHeader from "@/components/CheckoutHeader";
import OrderCard from "@/components/OrderCard";
import { useOrders } from "@/context/OrderContext";
import { COLORS } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from "@/styles/order-history.styles";

export default function OrderHistory() {
  const { orders } = useOrders();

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
        <View style={styles.emptyState}>
          <Ionicons name="receipt-outline" size={80} color={COLORS.secondary} />
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptyMessage}>
            Your orders will appear here.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace("/tabs")}
            style={styles.emptyButton}
          >
            <Text style={styles.emptyButtonText}>Continue Shopping</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}
