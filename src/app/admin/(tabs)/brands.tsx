import CheckoutHeader from "@/components/CheckoutHeader";
import EmptyState from "@/components/EmptyState";
import { useBrands } from "@/context/BrandsContext";
import { styles } from "@/styles/admin.styles";
import { COLORS } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { FlatList, Image, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Lists every brand and opens the add and edit screen.
export default function AdminBrands() {
  const { brands } = useBrands();

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <StatusBar style="dark" />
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
              <Ionicons name="add" size={20} color={COLORS.background} />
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
            <Ionicons name="chevron-forward" size={20} color={COLORS.secondary} />
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}
