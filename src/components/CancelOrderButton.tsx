import ConfirmationModal from "@/components/ConfirmationModal";
import { useOrders } from "@/context/OrderContext";
import type { Order } from "@/types";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";

// Lets a customer cancel an order that is still "placed", after asking if they are sure.
// Shows nothing for other orders, unless a cancel just failed and the reason is shown.
export default function CancelOrderButton({ order }: { order: Order }) {
  const styles = useThemedStyles(createStyles);
  const { cancelOrder } = useOrders();
  const [isAsking, setIsAsking] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canCancel = order.status === "placed";

  if (!canCancel && !error) return null;

  async function confirmCancel() {
    setIsAsking(false);
    setError(null);
    setIsCancelling(true);

    try {
      await cancelOrder(order);
    } catch (cancelError) {
      console.error("Unable to cancel the order:", cancelError);
      // P0001 is the database saying the order is no longer "placed".
      setError(
        (cancelError as { code?: string }).code === "P0001"
          ? "This order can no longer be cancelled."
          : "We couldn't cancel the order. Check your internet connection and try again.",
      );
    }

    setIsCancelling(false);
  }

  return (
    <View style={styles.container}>
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
      {canCancel ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Cancel order ${order.id}`}
          disabled={isCancelling}
          onPress={() => setIsAsking(true)}
          style={[styles.button, isCancelling && styles.disabled]}
        >
          <Text style={styles.buttonText}>
            {isCancelling ? "Cancelling..." : "Cancel Order"}
          </Text>
        </Pressable>
      ) : null}

      <ConfirmationModal
        visible={isAsking}
        title="Cancel Order"
        message="Are you sure you want to cancel this order? This cannot be undone."
        cancelText="No"
        confirmText="Yes, cancel"
        onCancel={() => setIsAsking(false)}
        onConfirm={confirmCancel}
      />
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: {
      flexShrink: 1,
      alignItems: "flex-end",
      gap: 8,
    },
    button: {
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: colors.accent,
    },
    buttonText: {
      color: colors.white,
      fontSize: 14,
      fontWeight: "600",
    },
    disabled: {
      opacity: 0.5,
    },
    error: {
      color: colors.accent,
      fontSize: 13,
    },
  });
