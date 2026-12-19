import CheckoutHeader from "@/components/CheckoutHeader";
import EmptyState from "@/components/EmptyState";
import ConfirmationModal from "@/components/ConfirmationModal";
import type { PaymentProvider } from "@/data/paymentProviders";
import { createStyles } from "@/styles/payment-methods.styles";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePayment } from "@/context/PaymentContext";
import { useState } from "react";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

export default function PaymentMethods() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { savedPaymentMethods, removeSavedPaymentMethod } = usePayment();
  const [paymentMethodToRemove, setPaymentMethodToRemove] = useState<{
    id: string;
    provider: PaymentProvider;
  } | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);

  async function removeSelectedPaymentMethod() {
    const method = paymentMethodToRemove;
    setPaymentMethodToRemove(null);

    if (!method) return;

    setRemoveError(null);

    try {
      await removeSavedPaymentMethod(method.id);
    } catch (error) {
      console.error("Unable to remove the payment method:", error);
      setRemoveError(
        "We couldn’t remove your payment method. Check your internet connection and try again.",
      );
    }
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
      <CheckoutHeader title="Payment Methods" />
      <ConfirmationModal
        visible={paymentMethodToRemove !== null}
        title="Remove Payment Method"
        message={`Are you sure you want to remove ${paymentMethodToRemove?.provider ?? "this payment method"} from your saved payment methods?`}
        cancelText="Cancel"
        confirmText="Yes, remove"
        onCancel={() => setPaymentMethodToRemove(null)}
        onConfirm={removeSelectedPaymentMethod}
      />

      {savedPaymentMethods.length === 0 ? (
        <EmptyState
          icon="card-outline"
          title="No saved payment methods"
          message="Saved payment methods will appear here."
          actionLabel="Add Payment Method"
          onAction={() => router.push("/add-payment-method")}
        />
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.savedMethodsContent}
            showsVerticalScrollIndicator={false}
          >
            {savedPaymentMethods.map((method) => (
              <View key={method.id} style={styles.savedMethodCard}>
                <View style={styles.methodIcon}>
                  <Ionicons
                    name={
                      method.category === "card"
                        ? "card-outline"
                        : "phone-portrait-outline"
                    }
                    size={22}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.methodDetails}>
                  <Text style={styles.methodName}>{method.provider}</Text>
                  <Text style={styles.accountName}>{method.accountName}</Text>
                  <Text style={styles.maskedIdentifier}>
                    {method.maskedIdentifier}
                  </Text>
                </View>
                <View style={styles.methodActions}>
                  <TouchableOpacity
                    accessibilityLabel={`Edit ${method.provider} payment method`}
                    accessibilityRole="button"
                    onPress={() =>
                      router.push({
                        pathname: "/payment-method-form",
                        params: {
                          provider: method.provider,
                          methodId: method.id,
                        },
                      })
                    }
                    style={styles.actionButton}
                  >
                    <Ionicons
                      name="create-outline"
                      size={20}
                      color={colors.primary}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityLabel={`Remove ${method.provider} payment method`}
                    accessibilityRole="button"
                    onPress={() =>
                      setPaymentMethodToRemove({
                        id: method.id,
                        provider: method.provider,
                      })
                    }
                    style={styles.actionButton}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={20}
                      color={colors.accent}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>

          <SafeAreaView edges={["bottom"]} style={styles.footer}>
            {removeError ? (
              <Text accessibilityRole="alert" style={styles.removeError}>
                {removeError}
              </Text>
            ) : null}
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => router.push("/add-payment-method")}
              style={styles.addButton}
            >
              <Ionicons name="add" size={21} color={colors.white} />
              <Text style={styles.addButtonText}>Add Payment Method</Text>
            </TouchableOpacity>
          </SafeAreaView>
        </>
      )}
    </SafeAreaView>
  );
}
