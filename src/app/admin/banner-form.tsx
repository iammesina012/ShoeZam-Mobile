import CheckoutHeader from "@/components/CheckoutHeader";
import ConfirmationModal from "@/components/ConfirmationModal";
import ThemedStatusBar from "@/components/ThemedStatusBar";
import { useBanners } from "@/context/BannersContext";
import { useProducts } from "@/context/ProductsContext";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import { createFormStyles } from "@/styles/admin.styles";
import type { PictureFile } from "@/types";
import { pickPicture } from "@/utils/picture";
import { firstParam } from "@/utils/route";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Adds a banner, or changes the one whose id comes in the route.
export default function BannerForm() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createFormStyles);
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const bannerId = firstParam(params.id);
  const { banners, addBanner, updateBanner, deleteBanner } = useBanners();
  const { products } = useProducts();
  const banner = banners.find((item) => item.id === bannerId);
  const isEditing = Boolean(bannerId);

  const [pictureUri, setPictureUri] = useState<string | null>(null);
  const [picture, setPicture] = useState<PictureFile | null>(null);
  const [productId, setProductId] = useState(banner?.productId ?? null);
  const [showErrors, setShowErrors] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // a wrong id in the route (for example a banner that was just deleted).
  if (isEditing && !banner && !isSaving) {
    return (
      <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1, backgroundColor: colors.background }}>
        <ThemedStatusBar />
        <CheckoutHeader title="Edit Banner" onBackPress={() => router.back()} />
        <Text style={[styles.hint, { padding: 20 }]}>
          We couldn&apos;t find that banner.
        </Text>
      </SafeAreaView>
    );
  }

  const shownPicture = pictureUri ?? banner?.imageUrl;
  const pictureError = !shownPicture ? "Choose a picture." : null;

  async function choosePicture() {
    const result = await pickPicture();

    if (result.status === "error") {
      setSaveError(result.message);
    } else if (result.status === "picked") {
      setPictureUri(result.uri);
      setPicture(result.picture);
      setSaveError(null);
    }
  }

  async function saveBanner() {
    setShowErrors(true);
    if (pictureError) return;

    setSaveError(null);
    setIsSaving(true);

    try {
      if (bannerId) {
        await updateBanner(bannerId, { productId, picture });
      } else {
        await addBanner({ productId, picture });
      }
      router.back();
    } catch (error) {
      console.error("Unable to save the banner:", error);
      setSaveError(
        "We couldn't save the banner. Check your internet connection and try again.",
      );
      setIsSaving(false);
    }
  }

  async function confirmDelete() {
    if (!bannerId) return;

    setShowDeleteModal(false);
    setSaveError(null);
    setIsSaving(true);

    try {
      await deleteBanner(bannerId);
      router.back();
    } catch (error) {
      console.error("Unable to delete the banner:", error);
      setSaveError("We couldn't delete the banner. Please try again.");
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
        title={isEditing ? "Edit Banner" : "Add Banner"}
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <Text style={styles.label}>Picture</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={shownPicture ? "Change picture" : "Upload picture"}
            style={[
              styles.uploadBox,
              styles.bannerUploadBox,
              showErrors && pictureError ? styles.uploadBoxError : null,
            ]}
            onPress={choosePicture}
          >
            {shownPicture ? (
              <Image
                source={{ uri: shownPicture }}
                style={styles.uploadPicture}
                resizeMode="cover"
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
          <Text style={styles.hint}>
            Best size: 1200 × 600. Other shapes are cropped to fit.
          </Text>
          {showErrors && pictureError ? (
            <Text accessibilityRole="alert" style={styles.errorText}>
              {pictureError}
            </Text>
          ) : null}
        </View>

        <View>
          <Text style={styles.label}>Tapping it opens (optional)</Text>
          <View style={styles.brandRow}>
            {[{ id: null, name: "Nothing" }, ...products].map((item) => {
              const isSelected = productId === item.id;

              return (
                <Pressable
                  key={item.id ?? "nothing"}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  style={[styles.brandChip, isSelected && styles.brandChipSelected]}
                  onPress={() => setProductId(item.id)}
                >
                  <Text
                    style={[
                      styles.brandChipText,
                      isSelected && styles.brandChipTextSelected,
                    ]}
                  >
                    {item.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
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
          onPress={saveBanner}
        >
          <Text style={styles.saveButtonText}>
            {isSaving ? "Saving..." : "Save Banner"}
          </Text>
        </Pressable>

        {isEditing ? (
          <Pressable
            accessibilityRole="button"
            disabled={isSaving}
            style={[styles.deleteButton, isSaving && styles.disabled]}
            onPress={() => setShowDeleteModal(true)}
          >
            <Text style={styles.deleteButtonText}>Delete Banner</Text>
          </Pressable>
        ) : null}
      </ScrollView>

      <ConfirmationModal
        visible={showDeleteModal}
        title="Delete Banner"
        message="Are you sure you want to delete this banner?"
        cancelText="No"
        confirmText="Yes, delete"
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
      />
    </SafeAreaView>
  );
}
