import { createStyles } from "@/styles/order-confirmation.styles";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

export default function OrderConfirmation() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  return (
    <SafeAreaView edges={["top", "bottom", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />

      <View style={styles.content}>
        <View style={styles.confirmation}>
          <View style={styles.iconCircle}>
            <Ionicons
              name="checkmark"
              size={42}
              color={colors.white}
            />
          </View>
          <Text style={styles.title}>Order placed successfully!</Text>
          <Text style={styles.message}>
            Thank you for shopping with ShoeZam. Your order has been received.
          </Text>

          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => router.push("/order-history")}
            style={styles.viewOrderButton}
          >
            <Text style={styles.viewOrderButtonText}>View Order</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
