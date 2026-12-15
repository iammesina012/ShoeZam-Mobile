import { styles } from "@/styles/order-history.styles";
import { COLORS } from "@/theme/colors";
import type { Order, OrderStatus } from "@/types";
import { formatCurrency } from "@/utils/money";
import { formatOrderDate } from "@/utils/order";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, Pressable, Text, View } from "react-native";

const STATUS_STYLES: Record<
  OrderStatus,
  { backgroundColor: string; color: string; label: string }
> = {
  placed: { backgroundColor: "#FFF4E5", color: "#A15C00", label: "Placed" },
  processing: {
    backgroundColor: "#EAF2FF",
    color: "#2459A6",
    label: "Processing",
  },
  shipping: {
    backgroundColor: "#EDEBFF",
    color: "#5B4BA6",
    label: "Shipping",
  },
  delivered: {
    backgroundColor: "#E8F5E9",
    color: "#2E7D32",
    label: "Delivered",
  },
  cancelled: {
    backgroundColor: "#FDECEC",
    color: COLORS.accent,
    label: "Cancelled",
  },
};

// One placed order: its items, payment method, and total. Tapping it opens the details.
export default function OrderCard({ order }: { order: Order }) {
  const statusStyle = STATUS_STYLES[order.status];
  const itemCount = order.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  return (
    <Pressable
      accessibilityLabel={`Order ${order.id}, view details`}
      accessibilityRole="button"
      onPress={() =>
        router.push({ pathname: "/order-details", params: { id: order.id } })
      }
      style={styles.orderCard}
    >
      <View style={styles.orderHeader}>
        <View style={styles.orderHeading}>
          <Text style={styles.orderId}>Order #{order.id}</Text>
          <Text style={styles.orderDate}>
            {formatOrderDate(order.date)}
          </Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: statusStyle.backgroundColor },
          ]}
        >
          <Text style={[styles.statusText, { color: statusStyle.color }]}>
            {statusStyle.label}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.products}>
        {order.items.map((item) => (
          <View
            key={`${item.productId}-${item.color}-${item.size}`}
            style={styles.productRow}
          >
            <View style={styles.productImageContainer}>
              <Image
                source={item.image}
                style={styles.productImage}
                resizeMode="contain"
              />
            </View>
            <View style={styles.productInfo}>
              <Text numberOfLines={2} style={styles.productName}>
                {item.productName}
              </Text>
              <Text style={styles.productVariant}>
                Color:{" "}
                <Text style={styles.productVariantValue}>
                  {item.color}
                </Text>
                {" · "}Size:{" "}
                <Text style={styles.productVariantValue}>
                  {item.size}
                </Text>
              </Text>
              {item.quantity > 1 && (
                <Text style={styles.productQuantity}>
                  Qty: {item.quantity}
                </Text>
              )}
            </View>
          </View>
        ))}
      </View>

      <View style={styles.divider} />

      <Text style={styles.paymentMethod}>
        Payment Method:{" "}
        <Text style={styles.paymentMethodValue}>
          {order.paymentMethod}
        </Text>
      </Text>
      <View style={styles.orderSummary}>
        <Text style={styles.itemCount}>Items: {itemCount}</Text>
        <View style={styles.totalContainer}>
          <Text style={styles.totalPrice}>
            {formatCurrency(order.total)}
          </Text>
        </View>
      </View>

      <View style={styles.viewDetails}>
        <Text style={styles.viewDetailsText}>View details</Text>
        <Ionicons name="chevron-forward" size={14} color={COLORS.accent} />
      </View>
    </Pressable>
  );
}
