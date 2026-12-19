import CheckoutHeader from "@/components/CheckoutHeader";
import { firstParam } from "@/utils/route";
import { getPaymentCategory, isPaymentProvider } from "@/data/paymentProviders";
import {
  getIdentifierLabel,
  getIdentifierPlaceholder,
  isCardProvider,
  isMobileWalletProvider,
  isValidIdentifier,
  maskIdentifier,
} from "@/utils/payment";
import { usePayment } from "@/context/PaymentContext";
import { createStyles } from "@/styles/payment-method-form.styles";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

export default function PaymentMethodForm() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const {
    provider: routeProvider,
    methodId: routeMethodId,
  } = useLocalSearchParams<{
    provider?: string;
    methodId?: string;
  }>();
  const providerValue = firstParam(routeProvider);
  const methodId = firstParam(routeMethodId);
  const provider = isPaymentProvider(providerValue) ? providerValue : null;
  const {
    savedPaymentMethods,
    addSavedPaymentMethod,
    updateSavedPaymentMethod,
  } = usePayment();
  const existingMethod = savedPaymentMethods.find(
    (method) => method.id === methodId,
  );
  const [accountName, setAccountName] = useState(
    existingMethod?.accountName ?? "",
  );
  const [identifier, setIdentifier] = useState("");
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const isEditing = methodId !== undefined;

  if (
    !provider ||
    (isEditing &&
      (!existingMethod || existingMethod.provider !== provider))
  ) {
    return (
      <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
        <ThemedStatusBar />
        <CheckoutHeader title="Add Payment Method" />
        <View style={styles.invalidState}>
          <Text style={styles.invalidMessage}>
            {isEditing
              ? "This saved payment method could not be found."
              : "This payment option could not be found."}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const selectedProvider = provider;
  const methodBeingEdited = existingMethod;
  const isCard = isCardProvider(selectedProvider);
  const identifierLabel = getIdentifierLabel(selectedProvider);
  const hasAccountNameError =
    showValidationErrors && accountName.trim().length === 0;
  const hasIdentifierError =
    showValidationErrors && !isValidIdentifier(selectedProvider, identifier);

  async function savePaymentMethod() {
    setShowValidationErrors(true);

    if (
      !accountName.trim() ||
      !isValidIdentifier(selectedProvider, identifier)
    ) {
      return;
    }

    const updatedMethod = {
      provider: selectedProvider,
      category: getPaymentCategory(selectedProvider),
      accountName: accountName.trim(),
      maskedIdentifier: maskIdentifier(selectedProvider, identifier),
    };

    setSaveError(null);
    setIsSaving(true);

    try {
      if (methodBeingEdited) {
        await updateSavedPaymentMethod(methodBeingEdited.id, updatedMethod);
      } else {
        await addSavedPaymentMethod(updatedMethod);
      }

      router.back();
    } catch (error) {
      console.error("Unable to save the payment method:", error);
      setSaveError(
        "We couldn’t save your payment method. Check your internet connection and try again.",
      );
      setIsSaving(false);
    }
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
      <CheckoutHeader
        title={`${isEditing ? "Edit" : "Add"} ${selectedProvider}`}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          contentContainerStyle={styles.formContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.demoNotice}>
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={colors.accent}
            />
            <Text style={styles.demoNoticeText}>
              {isEditing
                ? "Re-enter the payment detail to update it. Only a masked value is saved."
                : "Demo only. Use sample details; only a masked value will be saved."}
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              {isCard ? "Cardholder Name" : "Account Name"}
            </Text>
            <TextInput
              accessibilityLabel={isCard ? "Cardholder Name" : "Account Name"}
              autoCapitalize="words"
              onChangeText={setAccountName}
              placeholder={
                isCard ? "Enter the cardholder name" : "Enter the account name"
              }
              placeholderTextColor={colors.secondary}
              style={[styles.input, hasAccountNameError && styles.inputError]}
              value={accountName}
            />
            {hasAccountNameError ? (
              <Text accessibilityRole="alert" style={styles.fieldError}>
                Enter a name.
              </Text>
            ) : null}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{identifierLabel}</Text>
            <TextInput
              accessibilityLabel={identifierLabel}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType={
                selectedProvider === "PayPal"
                  ? "email-address"
                  : isCard
                    ? "number-pad"
                    : "phone-pad"
              }
              onChangeText={setIdentifier}
              placeholder={getIdentifierPlaceholder(selectedProvider)}
              placeholderTextColor={colors.secondary}
              style={[styles.input, hasIdentifierError && styles.inputError]}
              value={identifier}
            />
            {hasIdentifierError ? (
              <Text accessibilityRole="alert" style={styles.fieldError}>
                {selectedProvider === "PayPal"
                  ? "Enter a valid PayPal email address."
                  : isCard
                    ? "Enter the last four digits."
                    : isMobileWalletProvider(selectedProvider)
                      ? "Enter an 11-digit mobile number."
                    : "Enter at least four digits."}
              </Text>
            ) : null}
          </View>
        </ScrollView>

        <SafeAreaView edges={["bottom"]} style={styles.footer}>
          {saveError ? (
            <Text accessibilityRole="alert" style={styles.saveError}>
              {saveError}
            </Text>
          ) : null}
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{ disabled: isSaving }}
            disabled={isSaving}
            onPress={savePaymentMethod}
            style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          >
            <Text style={styles.saveButtonText}>
              {isEditing ? "Save Changes" : "Save Payment Method"}
            </Text>
          </TouchableOpacity>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
