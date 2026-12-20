import { AuthProvider, useAuth } from "@/context/AuthContext";
import { AddressProvider } from "@/context/AddressContext";
import { BagProvider } from "@/context/BagContext";
import { NotificationProvider } from "@/context/NotificationContext";
import { OrderProvider } from "@/context/OrderContext";
import { PaymentProvider } from "@/context/PaymentContext";
import { BannersProvider } from "@/context/BannersContext";
import { BrandsProvider } from "@/context/BrandsContext";
import { ProductsProvider } from "@/context/ProductsContext";
import { ProfileProvider } from "@/context/ProfileContext";
import { ThemeProvider, useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";
import { WishlistProvider } from "@/context/WishlistContext";
import ErrorScreen from "@/components/ErrorScreen";
import PersistenceGate from "@/components/PersistenceGate";
import WishlistToast from "@/components/WishlistToast";
import type { Colors } from "@/theme/colors";
import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider as NavigationThemeProvider,
} from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ActivityIndicator, StyleSheet, View } from "react-native";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BannersProvider>
          <ProductsProvider>
            <BrandsProvider>
              <ProfileProvider>
                <AddressProvider>
                  <WishlistProvider>
                    <OrderProvider>
                      <PaymentProvider>
                        <BagProvider>
                          <NotificationProvider>
                            <GestureHandlerRootView style={{ flex: 1 }}>
                              <PersistenceGate>
                                <>
                                  <RootNavigator />
                                  <WishlistToast />
                                </>
                              </PersistenceGate>
                            </GestureHandlerRootView>
                          </NotificationProvider>
                        </BagProvider>
                      </PaymentProvider>
                    </OrderProvider>
                  </WishlistProvider>
                </AddressProvider>
              </ProfileProvider>
            </BrandsProvider>
          </ProductsProvider>
        </BannersProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

function RootNavigator() {
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const {
    session,
    status,
    initializationError,
    canRetryInitialization,
    retryInitialization,
    isPasswordRecovery,
  } = useAuth();

  if (status === "loading") {
    return (
      <View style={styles.loading}>
        <ThemedStatusBar />
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (status === "error") {
    return (
      <>
        <ThemedStatusBar />
        <ErrorScreen
          title="Unable to start ShoeZam"
          message={initializationError}
          actionLabel={canRetryInitialization ? "Try Again" : undefined}
          onAction={retryInitialization}
        />
      </>
    );
  }

  const isSignedIn = session !== null;

  // Colors behind and between the screens, so dark mode has no white flash.
  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      background: colors.background,
      card: colors.background,
    },
  };

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />

        {/* redirectTo sends the user straight to the right screen when they sign in or out, instead of landing on the empty index screen. */}
        <Stack.Protected
          guard={!isSignedIn}
          redirectTo={isPasswordRecovery ? "reset-password" : "tabs"}
        >
          <Stack.Screen name="login" options={{ animation: "none" }} />
          <Stack.Screen name="register" options={{ animation: "none" }} />
          <Stack.Screen name="forgot-password" />
          <Stack.Screen name="auth/callback" />
        </Stack.Protected>

        {/* Only while the user is choosing a new password after a reset link. */}
        <Stack.Protected
          guard={isSignedIn && isPasswordRecovery}
          redirectTo={isSignedIn ? "tabs" : "login"}
        >
          <Stack.Screen name="reset-password" />
        </Stack.Protected>

        <Stack.Protected
          guard={isSignedIn && !isPasswordRecovery}
          redirectTo={isPasswordRecovery ? "reset-password" : "login"}
        >
          <Stack.Screen name="tabs" />
          <Stack.Screen name="address-form" />
          <Stack.Screen name="add-payment-method" />
          <Stack.Screen name="address-selection" />
          <Stack.Screen name="payment-method-selection" />
          <Stack.Screen name="payment-method-form" />
          <Stack.Screen name="order-history" />
          <Stack.Screen name="order-details" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="notification-settings" />
          <Stack.Screen name="order-confirmation" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="change-password" />
          <Stack.Screen name="help-center" />
          <Stack.Screen name="checkout" />
          <Stack.Screen name="search-results" />
          <Stack.Screen name="product/[id]" />
          <Stack.Screen name="brand/[id]" />
          <Stack.Screen name="shop" />
          <Stack.Screen name="terms-privacy" />
          <Stack.Screen name="my-addresses" />
          <Stack.Screen name="payment-methods" />
          {/* the admin folder checks the admin role itself, see app/admin/_layout.tsx. */}
          <Stack.Screen name="admin" />
        </Stack.Protected>
      </Stack>
    </NavigationThemeProvider>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    loading: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
    },
  });
