import { orderStyles, styles } from "@/styles/admin.styles";
import { COLORS } from "@/theme/colors";
import type { Order } from "@/types";
import { formatCurrency } from "@/utils/money";
import { formatOrderDate, STATUS_STYLES } from "@/utils/order";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

// One customer order in the admin lists. Tapping it opens the order.
export default function AdminOrderRow({ order }: { order: Order }) {
  const statusStyle = STATUS_STYLES[order.status];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Order ${order.id}, ${statusStyle.label}`}
      style={styles.productRow}
      onPress={() =>
        router.push({ pathname: "/admin/order", params: { id: order.dbId } })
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
}
