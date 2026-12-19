import ErrorScreen from "@/components/ErrorScreen";
import { useAddress } from "@/context/AddressContext";
import { useBag } from "@/context/BagContext";
import { useOrders } from "@/context/OrderContext";
import { usePayment } from "@/context/PaymentContext";
import { useBrands } from "@/context/BrandsContext";
import { useProducts } from "@/context/ProductsContext";
import { useProfile } from "@/context/ProfileContext";
import { useWishlist } from "@/context/WishlistContext";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import type { Colors } from "@/theme/colors";

export default function PersistenceGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const persistenceStates = [
    useBag().persistence,
    useWishlist().persistence,
    useAddress().persistence,
    useProfile().persistence,
    useOrders().persistence,
    usePayment().persistence,
    useProducts().persistence,
    useBrands().persistence,
  ];

  const hasError = persistenceStates.some(
    (state) => state.status === "error",
  );
  const hasSaveError = persistenceStates.some(
    (state) => state.error === "save",
  );
  const isLoading = persistenceStates.some(
    (state) => state.status === "loading",
  );

  return (
    <View style={styles.container}>
      {children}
      {hasError ? (
        <View style={styles.overlay}>
          <ErrorScreen
            title={
              hasSaveError
                ? "Your changes couldn’t be saved"
                : "We couldn’t load your account"
            }
            message={
              hasSaveError
                ? "Your latest changes may not be stored on this device. Please try saving them again."
                : "Check your internet connection and try again."
            }
            actionLabel={hasSaveError ? "Retry Save" : "Try Again"}
            onAction={() => persistenceStates.forEach((state) => state.retry())}
          />
        </View>
      ) : isLoading ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : null}
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    overlay: {
      ...StyleSheet.absoluteFill,
    },
    loadingOverlay: {
      ...StyleSheet.absoluteFill,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.background,
    },
  });
