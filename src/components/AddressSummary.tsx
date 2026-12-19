import { createStyles } from "@/styles/checkout.styles";
import type { ShippingAddress } from "@/types";
import { formatShippingAddress } from "@/utils/address";
import { Text, View } from "react-native";
import { useThemedStyles } from "@/context/ThemeContext";

// Shows an address as "name phone" followed by the full address.
export default function AddressSummary({
  address,
}: {
  address: ShippingAddress;
}) {
  const styles = useThemedStyles(createStyles);
  return (
    <>
      <View style={styles.addressContactRow}>
        <Text
          ellipsizeMode="tail"
          numberOfLines={1}
          style={[styles.addressSummary, styles.addressInlineName]}
        >
          {address.fullName}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.addressSummary, styles.addressPhone]}
        >
          {" "}
          {address.phoneNumber}
        </Text>
      </View>
      <Text style={[styles.addressSummary, styles.addressDetails]}>
        {formatShippingAddress(address)}
      </Text>
    </>
  );
}
