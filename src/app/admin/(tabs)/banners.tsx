import CheckoutHeader from "@/components/CheckoutHeader";
import EmptyState from "@/components/EmptyState";
import ThemedStatusBar from "@/components/ThemedStatusBar";
import { useBanners } from "@/context/BannersContext";
import { useProducts } from "@/context/ProductsContext";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import { createStyles } from "@/styles/admin.styles";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { FlatList, Image, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// more than this mostly goes unseen on Home.
const MAX_BANNERS = 5;

// Lists every Home banner and opens the add and edit screen.
export default function AdminBanners() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { banners, status, retry } = useBanners();
  const { allProducts } = useProducts();
  const isFull = banners.length >= MAX_BANNERS;
  // not before the list has loaded, when the count isn't known yet.
  const canAdd = status === "ready" && !isFull;

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
      <CheckoutHeader title="Banners" onBackPress={() => router.replace("/admin")} />

      <FlatList
        data={banners}
        keyExtractor={(banner) => banner.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <View style={styles.listHeader}>
              <Text style={styles.totalText}>
                Banners ({banners.length} of {MAX_BANNERS})
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add banner"
                accessibilityState={{ disabled: !canAdd }}
                disabled={!canAdd}
                style={[styles.addButton, !canAdd && styles.addButtonDisabled]}
                onPress={() => router.push("/admin/banner-form")}
              >
                <Ionicons name="add" size={20} color={colors.white} />
                <Text style={styles.addButtonText}>Add Banner</Text>
              </Pressable>
            </View>
            {isFull ? (
              <Text style={styles.bannerCaption}>
                Limit reached. Delete one to add another.
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          status === "error" ? (
            <EmptyState
              icon="cloud-offline-outline"
              title="Couldn't load the banners"
              message="Check your internet connection."
              actionLabel="Try Again"
              onAction={retry}
            />
          ) : status === "ready" ? (
            <EmptyState
              icon="images-outline"
              title="No banners yet"
              message="Home shows the built-in banner until you add one."
            />
          ) : undefined
        }
        renderItem={({ item: banner, index }) => {
          const product = allProducts.find((item) => item.id === banner.productId);

          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Edit banner ${index + 1}`}
              style={styles.bannerCard}
              onPress={() =>
                router.push({
                  pathname: "/admin/banner-form",
                  params: { id: banner.id },
                })
              }
            >
              <Image
                source={{ uri: banner.imageUrl }}
                style={styles.bannerPreview}
                resizeMode="cover"
              />
              <Text numberOfLines={1} style={styles.bannerCaption}>
                {product ? `Opens ${product.name}` : "Opens nothing"}
              </Text>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}
