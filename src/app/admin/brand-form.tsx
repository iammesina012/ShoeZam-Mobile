import CheckoutHeader from "@/components/CheckoutHeader";
import ConfirmationModal from "@/components/ConfirmationModal";
import { useBrands } from "@/context/BrandsContext";
import { createFormStyles } from "@/styles/admin.styles";
import type { PictureFile } from "@/types";
import { pickPicture } from "@/utils/picture";
import { firstParam } from "@/utils/route";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

// The database error codes that get their own message.
const DUPLICATE_NAME = "23505";
const BRAND_HAS_PRODUCTS = "23503";

function errorCode(error: unknown) {
  return (error as { code?: string } | null)?.code;
}

// Adds a brand, or changes the one whose id comes in the route.
export default function BrandForm() {
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(createFormStyles);
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const brandId = firstParam(params.id);
  const { brands, addBrand, updateBrand, deleteBrand } = useBrands();
  const brand = brands.find((item) => item.id === brandId);
  const isEditing = Boolean(brandId);

  const [name, setName] = useState(brand?.name ?? "");
  const [logoUri, setLogoUri] = useState<string | null>(null);
  const [logo, setLogo] = useState<PictureFile | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // a wrong id in the route (for example a brand that was just deleted).
  if (isEditing && !brand && !isSaving) {
    return (
      <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1, backgroundColor: colors.background }}>
        <ThemedStatusBar />
        <CheckoutHeader title="Edit Brand" onBackPress={() => router.back()} />
        <Text style={[styles.hint, { padding: 20 }]}>
          We couldn&apos;t find that brand.
        </Text>
      </SafeAreaView>
    );
  }

  // the logo is required for a new brand. A changed brand keeps its own.
  const hasLogo = Boolean(logo) || Boolean(brand?.logo);
  const nameError = !name.trim() ? "Enter the brand name." : null;
  const logoError = !hasLogo ? "Choose a logo." : null;
  const hasErrors = Boolean(nameError || logoError);
  const shownLogo = logoUri ? { uri: logoUri } : brand?.logo;

  async function chooseLogo() {
    const result = await pickPicture();

    if (result.status === "error") {
      setSaveError(result.message);
    } else if (result.status === "picked") {
      setLogoUri(result.uri);
      setLogo(result.picture);
      setSaveError(null);
    }
  }

  async function saveBrand() {
    setShowErrors(true);
    if (hasErrors) return;

    setSaveError(null);
    setIsSaving(true);

    const input = { name: name.trim(), logo };

    try {
      if (brandId) {
        await updateBrand(brandId, input);
      } else {
        await addBrand(input);
      }
      router.back();
    } catch (error) {
      console.error("Unable to save the brand:", error);
      setSaveError(
        errorCode(error) === DUPLICATE_NAME
          ? "A brand with this name already exists."
          : "We couldn't save the brand. Check your internet connection and try again.",
      );
      setIsSaving(false);
    }
  }

  async function confirmDelete() {
    if (!brandId) return;

    setShowDeleteModal(false);
    setSaveError(null);
    setIsSaving(true);

    try {
      await deleteBrand(brandId);
      router.back();
    } catch (error) {
      console.error("Unable to delete the brand:", error);
      setSaveError(
        errorCode(error) === BRAND_HAS_PRODUCTS
          ? "This brand still has products. Delete those products or change their brand first."
          : "We couldn't delete the brand. Please try again.",
      );
      setIsSaving(false);
    }
  }

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ThemedStatusBar />
      <CheckoutHeader
        title={isEditing ? "Edit Brand" : "Add Brand"}
        onBackPress={() => router.back()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo */}
          <View>
            <Text style={styles.label}>Logo</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={shownLogo ? "Change logo" : "Upload logo"}
              style={[
                styles.uploadBox,
                showErrors && logoError ? styles.uploadBoxError : null,
              ]}
              onPress={chooseLogo}
            >
              {shownLogo ? (
                <Image
                  source={shownLogo}
                  style={styles.uploadPicture}
                  tintColor={isDark ? colors.white : undefined}
                  resizeMode="contain"
                />
              ) : (
                <>
                  <Ionicons
                    name="cloud-upload-outline"
                    size={36}
                    color={colors.fieldValue}
                  />
                  <Text style={styles.uploadText}>Tap to upload image</Text>
                </>
              )}
            </Pressable>
            {shownLogo ? (
              <Text style={styles.hint}>Tap the logo to change it.</Text>
            ) : null}
            {showErrors && logoError ? (
              <Text accessibilityRole="alert" style={styles.errorText}>
                {logoError}
              </Text>
            ) : null}
          </View>

          {/* Name */}
          <View>
            <Text style={styles.label}>Name</Text>
            <TextInput
              accessibilityLabel="Name"
              value={name}
              onChangeText={setName}
              placeholder="Brand name"
              placeholderTextColor={colors.secondary}
              style={[styles.input, showErrors && nameError ? styles.inputError : null]}
            />
            {isEditing ? (
              <Text style={styles.hint}>
                Renaming a brand also renames it on all of its products.
              </Text>
            ) : null}
            {showErrors && nameError ? (
              <Text accessibilityRole="alert" style={styles.errorText}>
                {nameError}
              </Text>
            ) : null}
          </View>

          {saveError ? (
            <Text accessibilityRole="alert" style={styles.errorText}>
              {saveError}
            </Text>
          ) : null}

          <Pressable
            accessibilityRole="button"
            disabled={isSaving}
            style={[styles.saveButton, isSaving && styles.disabled]}
            onPress={saveBrand}
          >
            <Text style={styles.saveButtonText}>
              {isSaving ? "Saving..." : "Save Brand"}
            </Text>
          </Pressable>

          {isEditing ? (
            <Pressable
              accessibilityRole="button"
              disabled={isSaving}
              style={[styles.deleteButton, isSaving && styles.disabled]}
              onPress={() => setShowDeleteModal(true)}
            >
              <Text style={styles.deleteButtonText}>Delete Brand</Text>
            </Pressable>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmationModal
        visible={showDeleteModal}
        title="Delete Brand"
        message="This removes the brand. A brand that still has products cannot be deleted."
        cancelText="No"
        confirmText="Yes, delete"
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
      />
    </SafeAreaView>
  );
}
