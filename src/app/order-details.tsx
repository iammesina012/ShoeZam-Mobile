import CancelOrderButton from "@/components/CancelOrderButton";
import CheckoutHeader from "@/components/CheckoutHeader";
import EmptyState from "@/components/EmptyState";
import { useOrders } from "@/context/OrderContext";
import { createStyles } from "@/styles/order-details.styles";
import type { OrderStatus } from "@/types";
import { formatShippingAddress } from "@/utils/address";
import { formatCurrency } from "@/utils/money";
import { formatOrderDate } from "@/utils/order";
import { firstParam } from "@/utils/route";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback } from "react";
import { Image, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

// The steps an order goes through, in order. A cancelled order is shown separately.
const STEPS: { status: OrderStatus; label: string }[] = [
  { status: "placed", label: "Order Placed" },
  { status: "processing", label: "Processing" },
  { status: "shipping", label: "Shipped" },
  { status: "delivered", label: "Delivered" },
];

export default function OrderDetails() {
  const styles = useThemedStyles(createStyles);
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const { orders, refreshOrders } = useOrders();

  // load the latest status each time this screen is opened.
  useFocusEffect(
    useCallback(() => {
      void refreshOrders();
    }, [refreshOrders]),
  );
  const order = orders.find((candidate) => candidate.id === firstParam(id));

  if (!order) {
    return (
      <SafeAreaView style={styles.screen}>
        <ThemedStatusBar />
        <CheckoutHeader title="Order" onBackPress={() => router.back()} />
        <EmptyState
          icon="receipt-outline"
          title="Order not found"
          message="We couldn’t find this order."
          actionLabel="Back to Order History"
          onAction={() => router.replace("/order-history")}
        />
      </SafeAreaView>
    );
  }

  const reachedStep = STEPS.findIndex((step) => step.status === order.status);
  const itemCount = order.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ThemedStatusBar />
      <CheckoutHeader
        title={`Order #${order.id}`}
        onBackPress={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Status</Text>

          {order.status === "cancelled" ? (
            <Text style={styles.cancelledNotice}>
              This order was cancelled.
            </Text>
          ) : (
            STEPS.map((step, index) => {
              const isDone = index <= reachedStep;
              const isLast = index === STEPS.length - 1;

              return (
                <View key={step.status} style={styles.timelineRow}>
                  <View style={styles.timelineTrack}>
                    <View
                      style={[
                        styles.timelineDot,
                        isDone && styles.timelineDotDone,
                      ]}
                    />
                    {isLast ? null : (
                      <View
                        style={[
                          styles.timelineLine,
                          index < reachedStep && styles.timelineLineDone,
                        ]}
                      />
                    )}
                  </View>
                  <View style={styles.timelineText}>
                    <Text
                      style={[
                        styles.timelineLabel,
                        isDone && styles.timelineLabelDone,
                      ]}
                    >
                      {step.label}
                    </Text>
                    {index === 0 ? (
                      <Text style={styles.timelineDate}>
                        {formatOrderDate(order.date)}
                      </Text>
                    ) : null}
                  </View>
                </View>
              );
            })
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Products</Text>
          <View style={styles.productList}>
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
                  <Text style={[styles.productPrice, { marginTop: 3 }]}>
                    {formatCurrency(item.unitPrice)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {order.shippingAddress ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Shipping Details</Text>
            <Text style={styles.addressName}>
              {order.shippingAddress.fullName}{" "}
              <Text style={styles.addressSeparator}>|</Text>{" "}
              {order.shippingAddress.phoneNumber}
            </Text>
            <Text style={styles.addressText}>
              {formatShippingAddress(order.shippingAddress)}
            </Text>
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Payment Method</Text>
            <Text style={styles.summaryValue}>{order.paymentMethod}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Items</Text>
            <Text style={styles.summaryValue}>{itemCount}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatCurrency(order.total)}</Text>
          </View>
        </View>

        <CancelOrderButton order={order} />
      </ScrollView>
    </SafeAreaView>
  );
}
