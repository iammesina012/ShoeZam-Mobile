import AddressSummary from "@/components/AddressSummary";
import CheckoutHeader from "@/components/CheckoutHeader";
import EmptyState from "@/components/EmptyState";
import { useAddress } from "@/context/AddressContext";
import { createStyles } from "@/styles/checkout.styles";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

export default function MyAddresses() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { addresses } = useAddress();

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={styles.selectionScreen}
    >
      <ThemedStatusBar />
      <CheckoutHeader title="My Addresses" />

      <ScrollView
        contentContainerStyle={styles.addressListContent}
        showsVerticalScrollIndicator={false}
      >
        {addresses.length === 0 ? (
          <EmptyState
            icon="location-outline"
            title="No addresses yet"
            message="Add an address to make checkout easier."
          />
        ) : (
          addresses.map((address) => (
            <View key={address.id} style={styles.addressCard}>
              <View style={styles.selectableAddress}>
                <AddressSummary address={address} />
              </View>

              <Pressable
                accessibilityLabel={`Edit address for ${address.fullName}`}
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: "/address-form",
                    params: { addressId: address.id },
                  })
                }
                style={styles.editButton}
              >
                <Ionicons
                  name="create-outline"
                  size={21}
                  color={colors.primary}
                />
              </Pressable>
            </View>
          ))
        )}
      </ScrollView>

      <SafeAreaView edges={["bottom"]} style={styles.formFooter}>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => router.push("/address-form")}
          style={styles.addAddressButton}
        >
          <Ionicons name="add" size={21} color={colors.white} />
          <Text style={styles.addAddressButtonText}>Add a New Address</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </SafeAreaView>
  );
}
