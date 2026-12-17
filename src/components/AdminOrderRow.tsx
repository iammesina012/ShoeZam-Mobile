import { orderStyles } from "@/styles/admin.styles";
import type { Order } from "@/types";
import { formatCurrency } from "@/utils/money";
import { formatOrderDate, STATUS_STYLES } from "@/utils/order";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

// One customer order in the admin lists. Tapping it opens the order.
export default function AdminOrderRow({ order }: { order: Order }) {
  const statusStyle = STATUS_STYLES[order.status];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Order ${order.id}, ${statusStyle.label}`}
      style={orderStyles.card}
      onPress={() =>
        router.push({ pathname: "/admin/order", params: { id: order.dbId } })
      }
    >
      <View style={orderStyles.cardLine}>
        <Text style={orderStyles.orderNumber}>Order #{order.id}</Text>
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

      <View style={orderStyles.cardLine}>
        {/* a long name is cut off, the date next to it always shows. */}
        <View style={orderStyles.customer}>
          <Text numberOfLines={1} style={orderStyles.customerName}>
            {order.shippingAddress?.fullName ?? "Unknown customer"}
          </Text>
          <Text style={orderStyles.orderDate}> · {formatOrderDate(order.date)}</Text>
        </View>
        <Text style={orderStyles.total}>{formatCurrency(order.total)}</Text>
      </View>
    </Pressable>
  );
}
