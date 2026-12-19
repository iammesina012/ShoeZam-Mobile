import CheckoutHeader from "@/components/CheckoutHeader";
import EmptyState from "@/components/EmptyState";
import { useBrands } from "@/context/BrandsContext";
import { createStyles } from "@/styles/admin.styles";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { FlatList, Image, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

// Lists every brand and opens the add and edit screen.
export default function AdminBrands() {
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { brands } = useBrands();

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
      <CheckoutHeader title="Brands" onBackPress={() => router.replace("/admin")} />

      <FlatList
        data={brands}
        keyExtractor={(brand) => brand.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Text style={styles.totalText}>Total Brands ({brands.length})</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add brand"
              style={styles.addButton}
              onPress={() => router.push("/admin/brand-form")}
            >
              <Ionicons name="add" size={20} color={colors.white} />
              <Text style={styles.addButtonText}>Add Brand</Text>
            </Pressable>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="pricetag-outline"
            title="No brands yet"
            message="Add your first brand with the button above."
          />
        }
        renderItem={({ item: brand }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Edit ${brand.name}`}
            style={styles.productRow}
            onPress={() =>
              router.push({
                pathname: "/admin/brand-form",
                params: { id: brand.id },
              })
            }
          >
            <View style={[styles.productImageBox, styles.brandLogoBox]}>
              {brand.logo ? (
                <Image
                  source={brand.logo}
                  style={styles.productImage}
                  tintColor={isDark ? colors.white : undefined}
                  resizeMode="contain"
                />
              ) : (
                // no logo uploaded yet: the first letter of the name instead.
                <Text style={styles.brandInitial}>{brand.name.charAt(0)}</Text>
              )}
            </View>
            <View style={styles.productInfo}>
              <Text numberOfLines={2} style={styles.productName}>
                {brand.name}
              </Text>
              {!brand.logo ? (
                <Text style={styles.productMeta}>No logo yet</Text>
              ) : null}
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.secondary} />
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}
