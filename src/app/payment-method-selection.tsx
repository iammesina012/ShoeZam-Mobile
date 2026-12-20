import CheckoutHeader from "@/components/CheckoutHeader";
import { usePayment } from "@/context/PaymentContext";
import { createStyles } from "@/styles/payment-method-selection.styles";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

export default function PaymentMethodSelection() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { checkoutOptions, selectedPaymentOption, selectPaymentMethod } =
    usePayment();

  function choosePaymentMethod(paymentMethodId: string) {
    selectPaymentMethod(paymentMethodId);
    router.back();
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
      <CheckoutHeader title="Choose Payment Method" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.intro}>
          Choose how you would like to pay for your order.
        </Text>

        {checkoutOptions.map((method) => {
          const isSelected = method.id === selectedPaymentOption.id;

          return (
            <Pressable
              key={method.id}
              accessibilityLabel={`${method.label}, ${method.description}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              onPress={() => choosePaymentMethod(method.id)}
              style={[
                styles.methodCard,
                isSelected && styles.methodCardSelected,
              ]}
            >
              <View style={styles.methodIcon}>
                <Ionicons
                  name={method.icon}
                  size={23}
                  color={colors.primary}
                />
              </View>

              <View style={styles.methodDetails}>
                <Text style={styles.methodName}>{method.label}</Text>
                <Text style={styles.methodDescription}>
                  {method.description}
                </Text>
              </View>

              <Ionicons
                name={isSelected ? "radio-button-on" : "radio-button-off"}
                size={22}
                color={isSelected ? colors.accent : colors.secondary}
              />
            </Pressable>
          );
        })}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/add-payment-method")}
          style={styles.addButton}
        >
          <Ionicons name="add" size={20} color={colors.primary} />
          <Text style={styles.addButtonText}>Add Payment Method</Text>
        </Pressable>
      </ScrollView>

      <SafeAreaView edges={["bottom"]} style={styles.footer}>
        <View style={styles.notice}>
          <Ionicons
            name="shield-checkmark-outline"
            size={18}
            color={colors.secondary}
          />
          <Text style={styles.noticeText}>
            Payments are simulated in this demo. Nothing is charged.
          </Text>
        </View>
      </SafeAreaView>
    </SafeAreaView>
  );
}
