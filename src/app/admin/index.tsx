import CheckoutHeader from "@/components/CheckoutHeader";
import EmptyState from "@/components/EmptyState";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";

// Placeholder until the product and order screens are built.
export default function AdminPanel() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <CheckoutHeader
        title="Admin Panel"
        onBackPress={() => router.replace("/tabs/account")}
      />
      <EmptyState
        icon="construct-outline"
        title="Admin Panel"
        message="Product and order management is coming soon."
      />
    </SafeAreaView>
  );
}
