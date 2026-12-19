import { createOrderStyles } from "@/styles/admin.styles";
import type { Order } from "@/types";
import { formatCurrency } from "@/utils/money";
import { formatOrderDate, getStatusStyles } from "@/utils/order";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";

// One customer order in the admin lists. Tapping it opens the order.
export default function AdminOrderRow({ order }: { order: Order }) {
  const orderStyles = useThemedStyles(createOrderStyles);
  const { isDark } = useTheme();
  const statusStyle = getStatusStyles(isDark)[order.status];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Order ${order.id}, ${statusStyle.label}`}
      style={orderStyles.card}
      onPress={() =>
        router.push({ pathname: "/admin/order", params: { id: order.dbId } })
      }
    >
      <View style={orderStyles.heading}>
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
        <Text style={orderStyles.detail}>{formatOrderDate(order.date)}</Text>
      </View>

      <View style={orderStyles.divider} />

      <View style={orderStyles.items}>
        {order.items.map((item) => (
          // a long shoe name is cut off, the quantity at the end always shows.
          <View
            key={`${item.productId}-${item.color}-${item.size}`}
            style={orderStyles.item}
          >
            <Text numberOfLines={1} style={orderStyles.itemName}>
              {item.productName}
            </Text>
            <Text style={orderStyles.quantity}>x{item.quantity}</Text>
          </View>
        ))}
      </View>

      <View style={orderStyles.divider} />

      <View style={orderStyles.cardLine}>
        <Text numberOfLines={1} style={orderStyles.customerName}>
          {order.shippingAddress?.fullName ?? "Unknown customer"}
        </Text>
        <Text style={orderStyles.total}>{formatCurrency(order.total)}</Text>
      </View>
    </Pressable>
  );
}
