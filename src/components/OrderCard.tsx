import CancelOrderButton from "@/components/CancelOrderButton";
import { createStyles } from "@/styles/order-history.styles";
import type { Order } from "@/types";
import { formatCurrency } from "@/utils/money";
import { formatOrderDate, getStatusStyles } from "@/utils/order";
import { router } from "expo-router";
import { Image, Pressable, Text, View } from "react-native";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";

// One placed order: its items, payment method, and total. Tapping it opens the details.
export default function OrderCard({ order }: { order: Order }) {
  const styles = useThemedStyles(createStyles);
  const { isDark } = useTheme();
  const statusStyle = getStatusStyles(isDark)[order.status];
  const openDetails = () =>
    router.push({ pathname: "/order-details", params: { id: order.id } });

  return (
    // the cancel button sits outside the tappable area, so it does not open the details.
    <View style={styles.orderCard}>
      <Pressable
        accessibilityLabel={`Order ${order.id}, view details`}
        accessibilityRole="button"
        onPress={openDetails}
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
                <View style={styles.variantRow}>
                  <Text style={styles.productVariant}>
                    Color:{" "}
                    <Text style={styles.productVariantValue}>{item.color}</Text>
                    {" · "}Size:{" "}
                    <Text style={styles.productVariantValue}>{item.size}</Text>
                  </Text>
                  <Text style={styles.productQuantity}>x{item.quantity}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </Pressable>

      <View style={styles.divider} />

      <View style={styles.orderSummary}>
        <Pressable accessible={false} onPress={openDetails} style={styles.totalContainer}>
          <Text style={styles.totalLabel}>
            Total: <Text style={styles.totalPrice}>{formatCurrency(order.total)}</Text>
          </Text>
        </Pressable>
        <CancelOrderButton order={order} />
      </View>
    </View>
  );
}
