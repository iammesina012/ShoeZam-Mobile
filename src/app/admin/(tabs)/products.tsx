import CheckoutHeader from "@/components/CheckoutHeader";
import EmptyState from "@/components/EmptyState";
import { useProducts } from "@/context/ProductsContext";
import { createStyles } from "@/styles/admin.styles";
import { formatCurrency } from "@/utils/money";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { FlatList, Image, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

// Lists every product, including hidden ones, and opens the add and edit screen.
export default function AdminPanel() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { allProducts } = useProducts();

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
      <CheckoutHeader
        title="Products"
        onBackPress={() => router.replace("/admin")}
      />

      <FlatList
        data={allProducts}
        keyExtractor={(product) => product.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Text style={styles.totalText}>
              Total Products ({allProducts.length})
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add product"
              style={styles.addButton}
              onPress={() => router.push("/admin/product-form")}
            >
              <Ionicons name="add" size={20} color={colors.white} />
              <Text style={styles.addButtonText}>Add Product</Text>
            </Pressable>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="shirt-outline"
            title="No products yet"
            message="Add your first product with the button above."
          />
        }
        renderItem={({ item: product }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Edit ${product.name}`}
            style={styles.productRow}
            onPress={() =>
              router.push({
                pathname: "/admin/product-form",
                params: { id: product.id },
              })
            }
          >
            <View style={styles.productImageBox}>
              <Image
                source={product.image}
                style={styles.productImage}
                resizeMode="contain"
              />
            </View>
            <View style={styles.productInfo}>
              <Text numberOfLines={2} style={styles.productName}>
                {product.name}
              </Text>
              <Text style={styles.productMeta}>
                {product.brand} · {formatCurrency(product.price)}
              </Text>
              {product.isHidden ? (
                <View style={styles.hiddenBadge}>
                  <Text style={styles.hiddenBadgeText}>Hidden</Text>
                </View>
              ) : null}
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.secondary} />
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}
