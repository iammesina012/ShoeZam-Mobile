import CheckoutHeader from "@/components/CheckoutHeader";
import ConfirmationModal from "@/components/ConfirmationModal";
import EmptyState from "@/components/EmptyState";
import { useAdminOrders } from "@/context/AdminOrdersContext";
import { createFormStyles, createOrderStyles, createStyles } from "@/styles/admin.styles";
import { createStyles as createDetailStyles } from "@/styles/order-details.styles";
import type { OrderStatus } from "@/types";
import { formatShippingAddress } from "@/utils/address";
import { formatCurrency } from "@/utils/money";
import { formatOrderDate, ORDER_STATUSES, STATUS_STYLES } from "@/utils/order";
import { firstParam } from "@/utils/route";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

// One order of any customer: what was bought, where it goes, and its status, which the
// admin can change. The customer sees the change on their order timeline.
export default function AdminOrder() {
  const { colors } = useTheme();
  const detailStyles = useThemedStyles(createDetailStyles);
  const formStyles = useThemedStyles(createFormStyles);
  const orderStyles = useThemedStyles(createOrderStyles);
  const listStyles = useThemedStyles(createStyles);
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const { orders, updateStatus } = useAdminOrders();
  const order = orders.find((item) => item.dbId === firstParam(params.id));
  const [selected, setSelected] = useState<OrderStatus | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(
    null,
  );

  if (!order) {
    return (
      <SafeAreaView edges={["top", "left", "right"]} style={listStyles.screen}>
        <CheckoutHeader title="Order" onBackPress={() => router.back()} />
        <EmptyState
          icon="receipt-outline"
          title="Order not found"
          message="We couldn't find this order."
          actionLabel="Back to Orders"
          onAction={() => router.replace("/admin/orders")}
        />
      </SafeAreaView>
    );
  }

  // a delivered or cancelled order is finished: its status stays.
  const isFinal =
    order.status === "delivered" || order.status === "cancelled";
  const chosen = selected ?? order.status;
  const hasChange = chosen !== order.status;
  // an order only moves forward. Cancelling is possible until it is delivered.
  const currentStep = ORDER_STATUSES.indexOf(order.status);
  const chosenName = STATUS_STYLES[chosen].label.toLowerCase();

  async function saveStatus() {
    if (!order || !hasChange) return;

    setIsConfirming(false);
    setMessage(null);
    setIsSaving(true);

    try {
      const result = await updateStatus(order, chosen);
      setSelected(null);
      setMessage(
        result === "saved"
          ? { text: "Status updated.", isError: false }
          : {
              text: "This order changed while you were viewing it. Check its status and try again.",
              isError: true,
            },
      );
    } catch (error) {
      console.error("Unable to update the order status:", error);
      setMessage({
        text: "We couldn't update the status. Check your internet connection and try again.",
        isError: true,
      });
    }

    setIsSaving(false);
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={listStyles.screen}>
      <ThemedStatusBar />
      <CheckoutHeader title={`Order #${order.id}`} onBackPress={() => router.back()} />

      <ScrollView contentContainerStyle={formStyles.content}>
        <View style={orderStyles.section}>
          <Text style={orderStyles.sectionTitle}>Order Status</Text>
          {isFinal ? (
            <Text style={orderStyles.infoText}>
              This order was{" "}
              <Text
                style={{
                  color:
                    order.status === "cancelled"
                      ? colors.accent
                      : STATUS_STYLES[order.status].color,
                  fontWeight: "700",
                }}
              >
                {order.status}
              </Text>{" "}
              and can&apos;t be changed.
            </Text>
          ) : (
            <View style={orderStyles.statusOptions}>
              {ORDER_STATUSES.map((value) => {
                const isSelected = value === chosen;
                const isPast = ORDER_STATUSES.indexOf(value) < currentStep;

                return (
                  <Pressable
                    key={value}
                    accessibilityRole="radio"
                    accessibilityState={{
                      selected: isSelected,
                      disabled: isPast,
                    }}
                    disabled={isPast}
                    style={[
                      orderStyles.statusOption,
                      isSelected && orderStyles.statusOptionSelected,
                      isPast && formStyles.disabled,
                    ]}
                    onPress={() => setSelected(value)}
                  >
                    <Text
                      style={[
                        orderStyles.statusOptionText,
                        isSelected && orderStyles.statusOptionTextSelected,
                      ]}
                    >
                      {STATUS_STYLES[value].label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
          {message ? (
            <Text
              accessibilityRole="alert"
              style={message.isError ? formStyles.errorText : formStyles.hint}
            >
              {message.text}
            </Text>
          ) : null}
          {isFinal ? null : (
            <Pressable
              accessibilityRole="button"
              disabled={!hasChange || isSaving}
              style={[
                formStyles.saveButton,
                (!hasChange || isSaving) && formStyles.disabled,
              ]}
              onPress={() => setIsConfirming(true)}
            >
              <Text style={formStyles.saveButtonText}>
                {isSaving ? "Saving..." : "Update Status"}
              </Text>
            </Pressable>
          )}
        </View>

        <View style={orderStyles.section}>
          <Text style={orderStyles.sectionTitle}>Customer Information</Text>
          <View style={orderStyles.infoCard}>
            {order.shippingAddress ? (
              <>
                <Text style={orderStyles.infoStrong}>
                  {order.shippingAddress.fullName}{" "}
                  <Text style={orderStyles.separator}>|</Text>{" "}
                  {order.shippingAddress.phoneNumber}
                </Text>
                <Text style={orderStyles.infoText}>
                  {formatShippingAddress(order.shippingAddress)}
                </Text>
              </>
            ) : (
              <Text style={orderStyles.infoText}>
                No address was saved with this order.
              </Text>
            )}
          </View>
        </View>

        <View style={orderStyles.section}>
          <Text style={orderStyles.sectionTitle}>Products Ordered</Text>
          {order.items.map((item) => (
            <View
              key={`${item.productId}-${item.color}-${item.size}`}
              style={listStyles.productRow}
            >
              <View style={listStyles.productImageBox}>
                <Image
                  source={item.image}
                  style={listStyles.productImage}
                  resizeMode="contain"
                />
              </View>
              {/* the same text layout as the customer's Order Details. */}
              <View style={detailStyles.productInfo}>
                <Text numberOfLines={2} style={detailStyles.productName}>
                  {item.productName}
                </Text>
                <View style={detailStyles.variantRow}>
                  <Text style={detailStyles.productVariant}>
                    Color:{" "}
                    <Text style={detailStyles.productVariantValue}>{item.color}</Text>
                    {" · "}Size:{" "}
                    <Text style={detailStyles.productVariantValue}>{item.size}</Text>
                  </Text>
                  <Text style={detailStyles.productQuantity}>x{item.quantity}</Text>
                </View>
                <Text style={[detailStyles.productPrice, { marginTop: 3 }]}>
                  {formatCurrency(item.unitPrice)}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={orderStyles.section}>
          <Text style={orderStyles.sectionTitle}>Order Summary</Text>
          <View style={orderStyles.infoCard}>
            <View style={orderStyles.cardLine}>
              <Text style={orderStyles.infoText}>Date placed</Text>
              <Text style={orderStyles.infoValue}>
                {formatOrderDate(order.date)}
              </Text>
            </View>
            <View style={orderStyles.cardLine}>
              <Text style={orderStyles.infoText}>Payment</Text>
              <Text style={orderStyles.infoValue}>{order.paymentMethod}</Text>
            </View>
            <View style={orderStyles.divider} />
            <View style={orderStyles.cardLine}>
              <Text style={orderStyles.infoStrong}>Total</Text>
              <Text style={orderStyles.total}>{formatCurrency(order.total)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <ConfirmationModal
        visible={isConfirming}
        title={chosen === "cancelled" ? "Cancel Order" : "Update Status"}
        message={
          chosen === "cancelled"
            ? "Are you sure you want to cancel this order? This cannot be undone."
            : `Are you sure you want to mark this order as ${chosenName}? This cannot be undone.`
        }
        cancelText="No"
        confirmText={chosen === "cancelled" ? "Yes, cancel" : "Yes, update"}
        onCancel={() => setIsConfirming(false)}
        onConfirm={saveStatus}
      />
    </SafeAreaView>
  );
}
