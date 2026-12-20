import CheckoutHeader from "@/components/CheckoutHeader";
import ConfirmationModal from "@/components/ConfirmationModal";
import EmptyState from "@/components/EmptyState";
import { firstParam } from "@/utils/route";
import { useAddress } from "@/context/AddressContext";
import { createStyles } from "@/styles/checkout.styles";
import type { ShippingAddress, ShippingAddressInput } from "@/types";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type KeyboardTypeOptions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

type AddressField = {
  key: keyof ShippingAddressInput;
  label: string;
  keyboardType?: KeyboardTypeOptions;
  multiline?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
};

const PERSONAL_INFORMATION_FIELDS: AddressField[] = [
  {
    key: "fullName",
    label: "Full Name",
    autoCapitalize: "words",
  },
  {
    key: "phoneNumber",
    label: "Contact Number",
    keyboardType: "phone-pad",
  },
];

const ADDRESS_LINE_FIELDS: AddressField[] = [
  {
    key: "addressLine1",
    label: "Address Line 1",
  },
  {
    key: "addressLine2",
    label: "Address Line 2 (Optional)",
  },
];

const POSTAL_CODE_FIELD: AddressField = {
  key: "postalCode",
  label: "ZIP / Postal Code",
};

const BARANGAY_FIELD: AddressField = {
  key: "barangay",
  label: "Barangay",
  autoCapitalize: "words",
};

const CITY_FIELD: AddressField = {
  key: "city",
  label: "City / Municipality",
  autoCapitalize: "words",
};

const PROVINCE_FIELD: AddressField = {
  key: "province",
  label: "Province / State",
  autoCapitalize: "words",
};

const ADDRESS_FIELD_ROWS: AddressField[][] = [
  [CITY_FIELD, PROVINCE_FIELD],
  [BARANGAY_FIELD, POSTAL_CODE_FIELD],
];

const EMPTY_ADDRESS: ShippingAddressInput = {
  fullName: "",
  phoneNumber: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  province: "",
  barangay: "",
  postalCode: "",
};

function getAddressInput(address?: ShippingAddress): ShippingAddressInput {
  if (!address) return { ...EMPTY_ADDRESS };

  return {
    fullName: address.fullName,
    phoneNumber: address.phoneNumber,
    addressLine1: address.addressLine1,
    addressLine2: address.addressLine2,
    city: address.city,
    province: address.province,
    barangay: address.barangay,
    postalCode: address.postalCode,
  };
}

export default function AddressForm() {
  const { addressId: routeAddressId } = useLocalSearchParams<{
    addressId?: string;
  }>();
  const addressId = firstParam(routeAddressId);

  return <AddressFormFields key={addressId ?? "new"} addressId={addressId} />;
}

function AddressFormFields({ addressId }: { addressId?: string }) {
  const styles = useThemedStyles(createStyles);
  const { addresses, addAddress, updateAddress, deleteAddress } = useAddress();
  const existingAddress = addresses.find(
    (address) => address.id === addressId,
  );
  const [form, setForm] = useState<ShippingAddressInput>(() =>
    getAddressInput(existingAddress),
  );
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  async function confirmDelete() {
    if (!addressId) return;

    setShowDeleteModal(false);
    setSaveError(null);
    setIsSaving(true);

    try {
      await deleteAddress(addressId);
      router.back();
    } catch (error) {
      console.error("Unable to delete the address:", error);
      setSaveError(
        "We couldn't delete your address. Check your internet connection and try again.",
      );
      setIsSaving(false);
    }
  }

  async function saveAddress() {
    const hasMissingField = Object.entries(form).some(
      ([key, value]) =>
        key !== "addressLine2" && value.trim().length === 0,
    );

    if (hasMissingField) {
      setShowValidationErrors(true);
      return;
    }

    if (addressId && !existingAddress) {
      return;
    }

    setSaveError(null);
    setIsSaving(true);

    try {
      if (addressId) {
        await updateAddress(addressId, form);
      } else {
        await addAddress(form);
      }

      router.back();
    } catch (error) {
      console.error("Unable to save the address:", error);
      setSaveError(
        "We couldn't save your address. Check your internet connection and try again.",
      );
      setIsSaving(false);
    }
  }

  function renderField(field: AddressField, isColumn = false) {
    const hasFieldError =
      showValidationErrors &&
      field.key !== "addressLine2" &&
      form[field.key].trim().length === 0;

    return (
      <View
        key={field.key}
        style={
          isColumn
            ? [styles.inputGroup, styles.inputColumn]
            : styles.inputGroup
        }
      >
        <Text style={styles.inputLabel}>{field.label}</Text>
        <TextInput
          accessibilityLabel={field.label}
          autoCapitalize={field.autoCapitalize ?? "sentences"}
          keyboardType={field.keyboardType}
          multiline={field.multiline}
          onChangeText={(value) => {
            setForm((currentForm) => ({
              ...currentForm,
              [field.key]: value,
            }));
          }}
          style={[
            styles.input,
            hasFieldError && styles.inputError,
            field.multiline && styles.multilineInput,
          ]}
          value={form[field.key]}
        />
        {hasFieldError ? (
          <Text accessibilityRole="alert" style={styles.fieldError}>
            {field.label} is required.
          </Text>
        ) : null}
      </View>
    );
  }

  // not while it is being deleted, or this would flash before going back.
  if (addressId && !existingAddress && !isSaving) {
    return (
      <SafeAreaView
        edges={["top", "left", "right"]}
        style={styles.selectionScreen}
      >
        <ThemedStatusBar />
        <CheckoutHeader title="Edit Address" />
        <EmptyState
          icon="location-outline"
          title="Address not found"
          message="This address could not be found."
          actionLabel="Back to Addresses"
          onAction={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  const title = addressId ? "Edit Address" : "Add New Address";

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={styles.selectionScreen}
    >
      <ThemedStatusBar />
      <CheckoutHeader title={title} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.formContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {PERSONAL_INFORMATION_FIELDS.map((field) => (
            renderField(field)
          ))}

          {ADDRESS_LINE_FIELDS.map((field) => renderField(field))}

          {ADDRESS_FIELD_ROWS.map((fieldRow) => (
            <View key={fieldRow[0].key} style={styles.inputRow}>
              {fieldRow.map((field) => renderField(field, true))}
            </View>
          ))}
        </ScrollView>

        <SafeAreaView edges={["bottom"]} style={styles.formFooter}>
          {saveError ? (
            <Text accessibilityRole="alert" style={styles.fieldError}>
              {saveError}
            </Text>
          ) : null}
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{ disabled: isSaving }}
            disabled={isSaving}
            onPress={saveAddress}
            style={[
              styles.addAddressButton,
              isSaving && styles.addAddressButtonDisabled,
            ]}
          >
            <Text style={styles.addAddressButtonText}>
              {addressId ? "Save Address" : "Add Address"}
            </Text>
          </TouchableOpacity>
          {addressId ? (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={{ disabled: isSaving }}
              disabled={isSaving}
              onPress={() => setShowDeleteModal(true)}
              style={[
                styles.deleteAddressButton,
                isSaving && styles.addAddressButtonDisabled,
              ]}
            >
              <Text style={styles.deleteAddressButtonText}>Delete Address</Text>
            </TouchableOpacity>
          ) : null}
        </SafeAreaView>
      </KeyboardAvoidingView>

      <ConfirmationModal
        visible={showDeleteModal}
        title="Delete Address"
        message="Are you sure you want to delete this address?"
        cancelText="No"
        confirmText="Yes, delete"
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
      />
    </SafeAreaView>
  );
}
