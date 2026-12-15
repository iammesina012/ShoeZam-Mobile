import CheckoutHeader from "@/components/CheckoutHeader";
import MenuItem from "@/components/MenuItem";
import { COLORS } from "@/theme/colors";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// The start of the admin area: one entry for each thing an admin manages.
export default function AdminPanel() {
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: COLORS.background }}
    >
      <StatusBar style="dark" />
      <CheckoutHeader
        title="Admin Panel"
        onBackPress={() => router.replace("/tabs/account")}
      />

      <View style={{ paddingHorizontal: 20 }}>
        <MenuItem
          icon="shirt-outline"
          label="Products"
          onPress={() => router.push("/admin/products")}
        />
        <MenuItem
          icon="pricetag-outline"
          label="Brands"
          onPress={() => router.push("/admin/brands")}
        />
        <MenuItem
          icon="receipt-outline"
          label="Orders"
          onPress={() => router.push("/admin/orders")}
        />
      </View>
    </SafeAreaView>
  );
}
