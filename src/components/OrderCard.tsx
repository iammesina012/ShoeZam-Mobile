import CancelOrderButton from "@/components/CancelOrderButton";
import { styles } from "@/styles/order-history.styles";
import type { Order } from "@/types";
import { formatCurrency } from "@/utils/money";
import { formatOrderDate, STATUS_STYLES } from "@/utils/order";
import { router } from "expo-router";
import { Image, Pressable, Text, View } from "react-native";

// One placed order: its items, payment method, and total. Tapping it opens the details.
export default function OrderCard({ order }: { order: Order }) {
  const statusStyle = STATUS_STYLES[order.status];
  const itemCount = order.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  return (
    // the cancel button sits outside the tappable area, so it does not open the details.
    <View style={styles.orderCard}>
      <Pressable
        accessibilityLabel={`Order ${order.id}, view details`}
        accessibilityRole="button"
        onPress={() =>
          router.push({ pathname: "/order-details", params: { id: order.id } })
        }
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

        <View style={styles.orderSummary}>
          <Text style={styles.itemCount}>
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </Text>
          <Text style={styles.totalLabel}>
            Total: <Text style={styles.totalPrice}>{formatCurrency(order.total)}</Text>
          </Text>
        </View>
      </Pressable>
      <CancelOrderButton order={order} />
    </View>
  );
}
