import AddressSummary from "@/components/AddressSummary";
import CheckoutHeader from "@/components/CheckoutHeader";
import { formatCurrency } from "@/utils/money";
import { useAddress } from "@/context/AddressContext";
import { useBag } from "@/context/BagContext";
import { createStyles as createBagStyles } from "@/styles/bag.styles";
import { createStyles } from "@/styles/checkout.styles";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProducts } from "@/context/ProductsContext";
import { getBagLines, getBagTotal } from "@/utils/bag";
import { useOrders } from "@/context/OrderContext";
import { usePayment } from "@/context/PaymentContext";
import { PAYMENT_METHODS } from "@/data/paymentMethods";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

export default function Checkout() {
  const { colors } = useTheme();
  const bagStyles = useThemedStyles(createBagStyles);
  const styles = useThemedStyles(createStyles);
  const { bagItems, clearBag } = useBag();
  const { products } = useProducts();
  const { selectedAddress } = useAddress();
  const { createOrder } = useOrders();
  const { selectedPaymentMethodId } = usePayment();
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const selectedPaymentMethod = PAYMENT_METHODS.find(
    (method) => method.id === selectedPaymentMethodId,
  );

  // Bag items whose product no longer exists are left out instead of crashing checkout.
  const bagLines = getBagLines(bagItems, products);
  const orderItems = bagLines.map(({ item, product }) => ({
    productId: item.productId,
    productName: product.name,
    image: product.image,
    color: item.color,
    size: item.size,
    quantity: item.quantity,
    unitPrice: product.price,
  }));
  const totalPrice = getBagTotal(bagLines);
  const canPlaceOrder =
    orderItems.length > 0 &&
    selectedAddress !== null &&
    selectedPaymentMethod?.available === true &&
    !isPlacingOrder;

  async function handlePlaceOrder() {
    if (!canPlaceOrder || !selectedPaymentMethod || !selectedAddress) return;

    setOrderError(null);
    setIsPlacingOrder(true);

    try {
      await createOrder({
        items: orderItems,
        total: totalPrice,
        paymentMethod: selectedPaymentMethod.label,
        shippingAddress: selectedAddress,
      });
    } catch (error) {
      console.error("Unable to place the order:", error);
      setOrderError(
        "We couldn’t place your order. Check your internet connection and try again.",
      );
      setIsPlacingOrder(false);
      return;
    }

    // The order is saved, so the bag can be emptied.
    clearBag();
    router.replace("/order-confirmation");
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
      <CheckoutHeader title="Checkout" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Shipping Address</Text>
          </View>

          {selectedAddress ? (
            <View style={styles.sectionCard}>
              <AddressSummary address={selectedAddress} />
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => router.push("/address-selection")}
                style={[styles.addressAction, { marginTop: 14 }]}
              >
                <Text style={styles.addressActionText}>Change Address</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => router.push("/address-selection")}
              style={styles.addressAction}
            >
              <Ionicons name="add" size={20} color={colors.primary} />
              <Text style={styles.addressActionText}>Add Shipping Address</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Payment Method</Text>
          </View>

          <Pressable
            accessibilityLabel={`Payment method: ${selectedPaymentMethod?.label ?? "not selected"}. Change payment method.`}
            accessibilityRole="button"
            onPress={() => router.push("/payment-method-selection")}
            style={styles.sectionCard}
          >
            <View style={styles.paymentRow}>
              <View style={styles.paymentIcon}>
                <Ionicons
                  name={selectedPaymentMethod?.icon ?? "cash-outline"}
                  size={23}
                  color={colors.primary}
                />
              </View>
              <View style={styles.paymentDetails}>
                <Text style={styles.paymentName}>
                  {selectedPaymentMethod?.label ?? "Choose a payment method"}
                </Text>
                <Text style={styles.paymentDescription}>
                  {selectedPaymentMethod?.description}
                </Text>
              </View>
              <Text style={styles.paymentAction}>Change</Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>

      <SafeAreaView edges={["bottom"]} style={bagStyles.summary}>
        <View style={bagStyles.totalRow}>
          <Text style={bagStyles.totalLabel}>Total price</Text>
          <Text style={bagStyles.totalPrice}>
            {formatCurrency(totalPrice)}
          </Text>
        </View>

        {orderError ? (
          <Text accessibilityRole="alert" style={styles.orderError}>
            {orderError}
          </Text>
        ) : null}

        <TouchableOpacity
          accessibilityRole="button"
          disabled={!canPlaceOrder}
          onPress={handlePlaceOrder}
          style={[
            bagStyles.checkoutButton,
            !canPlaceOrder && { opacity: 0.5 },
          ]}
        >
          <Text style={bagStyles.checkoutButtonText}>Place Order</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </SafeAreaView>
  );
}
