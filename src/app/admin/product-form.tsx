import CheckoutHeader from "@/components/CheckoutHeader";
import ConfirmationModal from "@/components/ConfirmationModal";
import { useProducts } from "@/context/ProductsContext";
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
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

// Adds a product, or changes the one whose id comes in the route.
export default function ProductForm() {
  // "colors" is already the shoe colors on this form.
  const { colors: theme } = useTheme();
  const styles = useThemedStyles(createFormStyles);
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const productId = firstParam(params.id);
  const { allProducts, addProduct, updateProduct, deleteProduct } =
    useProducts();
  const { brands } = useBrands();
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
  const [picture, setPicture] = useState<PictureFile | null>(null);
  const [colorImages, setColorImages] = useState(product?.colorImages ?? {});
  // newly chosen color pictures, not uploaded until Save.
  const [colorPictures, setColorPictures] = useState<
    Record<string, { uri: string; picture: PictureFile }>
  >({});
  const [showErrors, setShowErrors] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // a wrong id in the route (for example a product that was just deleted).
  if (isEditing && !product && !isSaving) {
    return (
      <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1, backgroundColor: theme.background }}>
        <ThemedStatusBar />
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
  const hasPicture = Boolean(picture) || isEditing;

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
    const result = await pickPicture();

    if (result.status === "error") {
      setSaveError(result.message);
    } else if (result.status === "picked") {
      setPictureUri(result.uri);
      setPicture(result.picture);
      setSaveError(null);
    }
  }

  async function chooseColorPicture(color: string) {
    const result = await pickPicture();

    if (result.status === "error") {
      setSaveError(result.message);
    } else if (result.status === "picked") {
      const { uri, picture } = result;
      setColorPictures((current) => ({ ...current, [color]: { uri, picture } }));
      setSaveError(null);
    }
  }

  function removeColorPicture(color: string) {
    setColorPictures((current) => {
      const next = { ...current };
      delete next[color];
      return next;
    });
    setColorImages((current) => {
      const next = { ...current };
      delete next[color];
      return next;
    });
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
      picture,
      colorImages,
      colorPictures: Object.fromEntries(
        Object.entries(colorPictures).map(([color, chosen]) => [
          color,
          chosen.picture,
        ]),
      ),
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
    <SafeAreaView edges={["top", "left", "right"]} style={{ flex: 1, backgroundColor: theme.background }}>
      <ThemedStatusBar />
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
            <Text style={styles.label}>Shoe Picture</Text>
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
                    color={theme.fieldValue}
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
              placeholderTextColor={theme.secondary}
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
              {brands.map((item) => {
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
              placeholderTextColor={theme.secondary}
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
              placeholderTextColor={theme.secondary}
              style={[styles.input, showErrors && colorsError ? styles.inputError : null]}
            />
            <Text style={styles.hint}>Separate the colors with commas.</Text>
            {showErrors && colorsError ? (
              <Text accessibilityRole="alert" style={styles.errorText}>{colorsError}</Text>
            ) : null}
          </View>

          {/* A picture for each color */}
          {colorList.length > 0 ? (
            <View>
              <Text style={styles.label}>Color Pictures (optional)</Text>
              <View style={styles.colorPictureRow}>
                {[...new Set(colorList)].map((color) => {
                  const uri = colorPictures[color]?.uri ?? colorImages[color];

                  return (
                    <View key={color} style={styles.colorPictureItem}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Picture for ${color}`}
                        style={styles.colorPictureBox}
                        onPress={() => chooseColorPicture(color)}
                      >
                        {uri ? (
                          <Image
                            source={{ uri }}
                            style={styles.uploadPicture}
                            resizeMode="contain"
                          />
                        ) : (
                          <Ionicons
                            name="add"
                            size={28}
                            color={theme.fieldValue}
                          />
                        )}
                      </Pressable>
                      <Text numberOfLines={1} style={styles.colorPictureName}>
                        {color}
                      </Text>
                      {uri ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Remove the picture for ${color}`}
                          hitSlop={8}
                          onPress={() => removeColorPicture(color)}
                        >
                          <Text style={styles.colorPictureRemove}>Remove</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  );
                })}
              </View>
              <Text style={styles.hint}>
                A color without a picture shows the Shoe Picture.
              </Text>
            </View>
          ) : null}

          {/* Sizes */}
          <View>
            <Text style={styles.label}>Sizes</Text>
            <TextInput
              accessibilityLabel="Sizes"
              value={sizes}
              onChangeText={setSizes}
              placeholder="7, 7.5, 8, 8.5"
              placeholderTextColor={theme.secondary}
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
              placeholderTextColor={theme.secondary}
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
              trackColor={{ false: theme.borderStrong, true: theme.accent }}
              thumbColor={theme.white}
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
        title="Delete Product"
        message="This removes the product for everyone. To keep it, hide it instead."
        cancelText="No"
        confirmText="Yes, delete"
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
      />
    </SafeAreaView>
  );
}
