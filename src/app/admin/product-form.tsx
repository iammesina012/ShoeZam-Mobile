import CheckoutHeader from "@/components/CheckoutHeader";
import ConfirmationModal from "@/components/ConfirmationModal";
import { useProducts } from "@/context/ProductsContext";
import { BRANDS } from "@/data/brands";
import { formStyles as styles } from "@/styles/admin.styles";
import { COLORS } from "@/theme/colors";
import { firstParam } from "@/utils/route";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Adds a product, or changes the one whose id comes in the route.
export default function ProductForm() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const productId = firstParam(params.id);
  const { allProducts, addProduct, updateProduct, deleteProduct } =
    useProducts();
  const product = allProducts.find((item) => item.id === productId);
  const isEditing = Boolean(productId);

  const [name, setName] = useState(product?.name ?? "");
  const [brand, setBrand] = useState(product?.brand ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [colors, setColors] = useState(product?.colors.join(", ") ?? "");
  const [sizes, setSizes] = useState(product?.sizes.join(", ") ?? "");
  const [isHidden, setIsHidden] = useState(product?.isHidden ?? false);
  const [pictureUri, setPictureUri] = useState<string | null>(null);
  const [pictureBase64, setPictureBase64] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // a wrong id in the route (for example a product that was just deleted).
  if (isEditing && !product && !isSaving) {
    return (
      <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1 }}>
        <CheckoutHeader title="Edit Product" onBackPress={() => router.back()} />
        <Text style={[styles.hint, { padding: 20 }]}>
          We couldn&apos;t find that product.
        </Text>
      </SafeAreaView>
    );
  }

  const colorList = colors
    .split(",")
    .map((color) => color.trim())
    .filter(Boolean);
  const sizeList = sizes
    .split(",")
    .map((size) => size.trim())
    .filter(Boolean);
  const priceNumber = Number(price);
  // the picture is required for a new product. A changed product keeps its own.
  const hasPicture = Boolean(pictureBase64) || isEditing;

  const nameError = !name.trim() ? "Enter the product name." : null;
  const brandError = !brand ? "Choose a brand." : null;
  const priceError =
    !price.trim() || !Number.isFinite(priceNumber) || priceNumber <= 0
      ? "Enter a price above 0."
      : null;
  const colorsError =
    colorList.length === 0 ? "Enter at least one color." : null;
  const descriptionError = !description.trim() ? "Enter a description." : null;
  const sizesError = sizeList.length === 0 ? "Enter at least one size." : null;
  const pictureError = !hasPicture ? "Choose a picture." : null;
  const hasErrors = Boolean(
    nameError ||
      brandError ||
      priceError ||
      colorsError ||
      sizesError ||
      descriptionError ||
      pictureError,
  );

  async function choosePicture() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        // no cropping, so the whole shoe is kept. A lower quality keeps the file small.
        quality: 0.6,
        base64: true,
      });

      if (!result.canceled) {
        const { uri, base64 } = result.assets[0];

        if (!base64) {
          setSaveError("We couldn't read that picture. Please try another one.");
          return;
        }

        setPictureUri(uri);
        setPictureBase64(base64);
        setSaveError(null);
      }
    } catch (error) {
      console.error("Unable to select a product picture:", error);
      setSaveError("We couldn't open your photos. Please try again.");
    }
  }

  async function saveProduct() {
    setShowErrors(true);
    if (hasErrors) return;

    setSaveError(null);
    setIsSaving(true);

    const input = {
      name: name.trim(),
      brand,
      price: priceNumber,
      description: description.trim(),
      colors: colorList,
      sizes: sizeList,
      isHidden,
      pictureBase64,
    };

    try {
      if (productId) {
        await updateProduct(productId, input);
      } else {
        await addProduct(input);
      }
      router.back();
    } catch (error) {
      console.error("Unable to save the product:", error);
      setSaveError(
        "We couldn't save the product. Check your internet connection and try again.",
      );
      setIsSaving(false);
    }
  }

  async function confirmDelete() {
    if (!productId) return;

    setShowDeleteModal(false);
    setSaveError(null);
    setIsSaving(true);

    try {
      await deleteProduct(productId);
      router.back();
    } catch (error) {
      console.error("Unable to delete the product:", error);
      setSaveError("We couldn't delete the product. Please try again.");
      setIsSaving(false);
    }
  }

  const shownPicture = pictureUri ? { uri: pictureUri } : product?.image;

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar style="dark" />
      <CheckoutHeader
        title={isEditing ? "Edit Product" : "Add Product"}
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
          {/* Picture */}
          <View>
            <Text style={styles.label}>Picture</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={shownPicture ? "Change picture" : "Upload picture"}
              style={[
                styles.uploadBox,
                showErrors && pictureError ? styles.uploadBoxError : null,
              ]}
              onPress={choosePicture}
            >
              {shownPicture ? (
                <Image
                  source={shownPicture}
                  style={styles.uploadPicture}
                  resizeMode="contain"
                />
              ) : (
                <>
                  <Ionicons
                    name="cloud-upload-outline"
                    size={36}
                    color={COLORS.fieldValue}
                  />
                  <Text style={styles.uploadText}>Tap to upload image</Text>
                </>
              )}
            </Pressable>
            {shownPicture ? (
              <Text style={styles.hint}>Tap the picture to change it.</Text>
            ) : null}
            {showErrors && pictureError ? (
              <Text accessibilityRole="alert" style={styles.errorText}>
                {pictureError}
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
              placeholder="Product name"
              placeholderTextColor={COLORS.secondary}
              style={[styles.input, showErrors && nameError ? styles.inputError : null]}
            />
            {showErrors && nameError ? (
              <Text accessibilityRole="alert" style={styles.errorText}>{nameError}</Text>
            ) : null}
          </View>

          {/* Brand */}
          <View>
            <Text style={styles.label}>Brand</Text>
            <View style={styles.brandRow}>
              {BRANDS.map((item) => {
                const isSelected = brand === item.name;

                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    style={[styles.brandChip, isSelected && styles.brandChipSelected]}
                    onPress={() => setBrand(item.name)}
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
            {showErrors && brandError ? (
              <Text accessibilityRole="alert" style={styles.errorText}>{brandError}</Text>
            ) : null}
          </View>

          {/* Price */}
          <View>
            <Text style={styles.label}>Price (₱)</Text>
            <TextInput
              accessibilityLabel="Price"
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={COLORS.secondary}
              style={[styles.input, showErrors && priceError ? styles.inputError : null]}
            />
            {showErrors && priceError ? (
              <Text accessibilityRole="alert" style={styles.errorText}>{priceError}</Text>
            ) : null}
          </View>

          {/* Colors */}
          <View>
            <Text style={styles.label}>Colors</Text>
            <TextInput
              accessibilityLabel="Colors"
              value={colors}
              onChangeText={setColors}
              placeholder="White, Wolf Grey, Yellow Strike"
              placeholderTextColor={COLORS.secondary}
              style={[styles.input, showErrors && colorsError ? styles.inputError : null]}
            />
            <Text style={styles.hint}>Separate the colors with commas.</Text>
            {showErrors && colorsError ? (
              <Text accessibilityRole="alert" style={styles.errorText}>{colorsError}</Text>
            ) : null}
          </View>

          {/* Sizes */}
          <View>
            <Text style={styles.label}>Sizes</Text>
            <TextInput
              accessibilityLabel="Sizes"
              value={sizes}
              onChangeText={setSizes}
              placeholder="7, 7.5, 8, 8.5"
              placeholderTextColor={COLORS.secondary}
              style={[styles.input, showErrors && sizesError ? styles.inputError : null]}
            />
            <Text style={styles.hint}>Separate the sizes with commas.</Text>
            {showErrors && sizesError ? (
              <Text accessibilityRole="alert" style={styles.errorText}>{sizesError}</Text>
            ) : null}
          </View>

          {/* Description */}
          <View>
            <Text style={styles.label}>Description</Text>
            <TextInput
              accessibilityLabel="Description"
              value={description}
              onChangeText={setDescription}
              multiline
              placeholder="Tell customers about this shoe"
              placeholderTextColor={COLORS.secondary}
              style={[
                styles.input,
                styles.multiline,
                showErrors && descriptionError ? styles.inputError : null,
              ]}
            />
            {showErrors && descriptionError ? (
              <Text accessibilityRole="alert" style={styles.errorText}>{descriptionError}</Text>
            ) : null}
          </View>

          {/* Hidden */}
          <View style={styles.switchRow}>
            <View style={styles.switchText}>
              <Text style={styles.label}>Hide from customers</Text>
              <Text style={styles.hint}>
                Customers can no longer see it in the shop, search or wishlist, and it leaves their bags. Old orders keep it. Use this to stop selling a shoe without deleting it.
              </Text>
            </View>
            <Switch
              accessibilityLabel="Hide from customers"
              value={isHidden}
              onValueChange={setIsHidden}
              trackColor={{ true: COLORS.accent }}
            />
          </View>

          {saveError ? (
            <Text accessibilityRole="alert" style={styles.errorText}>{saveError}</Text>
          ) : null}

          <Pressable
            accessibilityRole="button"
            disabled={isSaving}
            style={[styles.saveButton, isSaving && styles.disabled]}
            onPress={saveProduct}
          >
            <Text style={styles.saveButtonText}>
              {isSaving ? "Saving..." : "Save Product"}
            </Text>
          </Pressable>

          {isEditing ? (
            <Pressable
              accessibilityRole="button"
              disabled={isSaving}
              style={[styles.deleteButton, isSaving && styles.disabled]}
              onPress={() => setShowDeleteModal(true)}
            >
              <Text style={styles.deleteButtonText}>Delete Product</Text>
            </Pressable>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmationModal
        visible={showDeleteModal}
        title="Delete product?"
        message="This removes the product for everyone. To keep it, hide it instead."
        cancelText="Cancel"
        confirmText="Delete"
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
      />
    </SafeAreaView>
  );
}
