import { useBanners } from "@/context/BannersContext";
import { useProducts } from "@/context/ProductsContext";
import { useThemedStyles } from "@/context/ThemeContext";
import { createStyles } from "@/styles/home.styles";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
  type ScrollViewInstance,
} from "react-native";

// the New Balance 574 shown in the built-in banner (its id in the Supabase products table).
const FEATURED_PRODUCT_ID = "e8d37ba4-e872-4ca1-a506-3d73a354e0ba";

// how long each banner stays before the next one slides in.
const SLIDE_EVERY_MS = 5000;

function openProduct(productId: string) {
  router.push({ pathname: "/product/[id]", params: { id: productId } });
}

// The banners on Home: swipe left or right, with a dot for each one.
export default function HeroCarousel() {
  const styles = useThemedStyles(createStyles);
  const { banners, status } = useBanners();
  const { getProduct } = useProducts();
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);
  // a banner may have been deleted since the last swipe.
  const activePage = Math.min(page, banners.length - 1);

  // Slides to the next banner, and from the last one back to the first. The wait
  // starts again after a swipe, and stops while another screen is open.
  useFocusEffect(
    useCallback(() => {
      if (banners.length < 2 || isDragging) return;

      const timer = setTimeout(() => {
        const nextPage = (activePage + 1) % banners.length;
        scrollRef.current?.scrollTo({ x: nextPage * width, animated: true });
      }, SLIDE_EVERY_MS);

      return () => clearTimeout(timer);
    }, [activePage, banners.length, isDragging, width]),
  );

  // an empty box while loading, so the built-in banner doesn't flash first.
  if (status === "loading") return <View style={styles.bannerPlaceholder} />;

  // shown until an admin uploads a banner.
  if (banners.length === 0) {
    return (
      <View style={styles.heroCard}>
        <View style={styles.leftSide}>
          <Text style={styles.heroLabel}>NEW ARRIVAL!</Text>
          <Text style={styles.heroTitle}>New Balance 574{"\n"}Core Men&apos;s</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => openProduct(FEATURED_PRODUCT_ID)}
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
    );
  }

  return (
    <View style={styles.carousel}>
      <ScrollView
        ref={scrollRef}
        horizontal
        onScrollBeginDrag={() => setIsDragging(true)}
        onScrollEndDrag={() => setIsDragging(false)}
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(event) =>
          setPage(Math.round(event.nativeEvent.contentOffset.x / width))
        }
      >
        {banners.map((banner, index) => {
          // hidden or deleted products can't be opened.
          const product = banner.productId
            ? getProduct(banner.productId)
            : undefined;

          return (
            <View key={banner.id} style={[styles.bannerPage, { width }]}>
              <Pressable
                accessibilityRole={product ? "button" : "image"}
                accessibilityLabel={
                  product
                    ? `Banner ${index + 1}, view ${product.name}`
                    : `Banner ${index + 1}`
                }
                disabled={!product}
                onPress={() => product && openProduct(product.id)}
                style={styles.banner}
              >
                <Image
                  source={{ uri: banner.imageUrl }}
                  style={styles.bannerImage}
                  resizeMode="cover"
                />
              </Pressable>
            </View>
          );
        })}
      </ScrollView>

      {banners.length > 1 ? (
        <View style={styles.dots} pointerEvents="none">
          {banners.map((banner, index) => (
            <View
              key={banner.id}
              style={[styles.dot, index === activePage && styles.dotActive]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}
