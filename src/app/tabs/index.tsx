import Header from "@/components/Header";
import ProductGrid from "@/components/ProductGrid";
import SearchBar from "@/components/SearchBar";
import { useBrands } from "@/context/BrandsContext";
import { useNotifications } from "@/context/NotificationContext";
import { useProducts } from "@/context/ProductsContext";
import { useTheme, useThemedStyles } from "@/context/ThemeContext";
import { createStyles } from "@/styles/home.styles";
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCallback, useState } from "react";

// the New Balance 574 shown in the big banner (its id in the Supabase products table).
const FEATURED_PRODUCT_ID = "e8d37ba4-e872-4ca1-a506-3d73a354e0ba";

export default function Home() {
  // keeps the search text until the user submits it.
  const [searchQuery, setSearchQuery] = useState("");
  const { products } = useProducts();
  const { brands } = useBrands();
  const { refreshNotifications } = useNotifications();
  const { isDark, colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  // so the red dot on the bell is up to date each time Home is opened.
  useFocusEffect(
    useCallback(() => {
      void refreshNotifications();
    }, [refreshNotifications]),
  );

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style={isDark ? "light" : "dark"} />
      {/* App Bar */}
      <Header showLogo showNotification />

      <SearchBar
        containerStyle={{ marginHorizontal: 20, marginTop: 16 }}
        value={searchQuery}
        onChangeText={setSearchQuery}
        onSubmitEditing={() => {
          const query = searchQuery.trim();
          // skip navigation when the search is empty.
          if (!query) return;

          // send the search text to the results screen.
          router.push({
            pathname: "/search-results",
            params: { query },
          });
        }}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.heroCard}>
          <View style={styles.leftSide}>
            <Text style={styles.heroLabel}>NEW ARRIVAL!</Text>
            <Text style={styles.heroTitle}>New Balance 574{"\n"}Core Men&apos;s</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                router.push({
                  pathname: "/product/[id]",
                  params: { id: FEATURED_PRODUCT_ID },
                })
              }
              style={styles.heroButton}
            >
              <Text style={styles.heroButtonText}>View Product</Text>
            </Pressable>
          </View>

          <Image
            source={require("@/assets/images/hero/newbalance-hero.png")}
            style={styles.rightImage}
          />
        </View>

        {/* Shop by Brand */}
        <View style={styles.brandSection}>
          <Text style={styles.sectionTitle}>
            Shop by <Text style={styles.highlightText}>Brand</Text>
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.brandScrollContainer}
          >
            {/* opens the full catalog instead of filtering to one brand. */}
            <Pressable
              style={styles.brandItem}
              accessibilityRole="button"
              accessibilityLabel="Shop all products"
              onPress={() => router.push("/shop")}
            >
              <View style={styles.brandCard}>
                <Text style={styles.shopAllCardText}>ALL</Text>
              </View>
              <Text style={styles.brandName}>Shop All</Text>
            </Pressable>
            {brands.map((brand) => (
              <Pressable
                key={brand.id}
                style={styles.brandItem}
                onPress={() =>
                  router.push({
                    pathname: "/brand/[id]",
                    params: { id: brand.id },
                  })
                }
              >
                <View style={styles.brandCard}>
                  {brand.logo ? (
                    <Image
                      source={brand.logo}
                      style={styles.brandLogo}
                      resizeMode="contain"
                      // the logos are black, so they are shown in white on the dark card.
                      tintColor={isDark ? colors.white : undefined}
                    />
                  ) : (
                    // no logo uploaded yet: the first letter of the name instead.
                    <Text style={styles.shopAllCardText}>{brand.name.charAt(0)}</Text>
                  )}
                </View>
                <Text style={styles.brandName}>{brand.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Product Catalog */}
        <View style={styles.productCatalogSection}>
          <Text style={styles.sectionTitle}>
            Most <Text style={styles.highlightText}>Popular</Text>
          </Text>

          <ProductGrid products={products} style={styles.productGrid} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
