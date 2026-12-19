import BagItemRow from "@/components/BagItemRow";
import EmptyState from "@/components/EmptyState";
import Header from "@/components/Header";
import { formatCurrency } from "@/utils/money";
import ConfirmationModal from "@/components/ConfirmationModal";
import { createStyles } from "@/styles/bag.styles";
import {
  TouchableOpacity,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useBag } from "@/context/BagContext";
import { useProducts } from "@/context/ProductsContext";
import { getBagLines, getBagTotal } from "@/utils/bag";
import { useState } from "react";
import type { BagItem } from "@/types";
import { useThemedStyles } from "@/context/ThemeContext";
import ThemedStatusBar from "@/components/ThemedStatusBar";

export default function Bag() {
  const styles = useThemedStyles(createStyles);
  const [isRemoveModalVisible, setIsRemoveModalVisible] = useState(false);
  const [selectedItemToRemove, setSelectedItemToRemove] =
    useState<BagItem | null>(null);

  const [bagError, setBagError] = useState<string | null>(null);

  const { bagItems, increaseQuantity, decreaseQuantity, removeFromBag } =
    useBag();
  const { products } = useProducts();

  // Runs one bag change. If saving it fails, a message is shown instead of nothing.
  async function changeBag(change: () => Promise<void>) {
    setBagError(null);

    try {
      await change();
    } catch (error) {
      console.error("Unable to update the bag:", error);
      setBagError(
        "We couldn’t update your bag. Check your internet connection and try again.",
      );
    }
  }
  // items whose product no longer exists are left out of the lines and total.
  const bagLines = getBagLines(bagItems, products);
  const isBagEmpty = bagLines.length === 0;
  const totalPrice = getBagTotal(bagLines);

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <ThemedStatusBar />
      {/* App Bar */}
      <Header title="My Shopping Bag" />

      <ConfirmationModal
        visible={isRemoveModalVisible}
        title="Remove Item"
        message="Are you sure you want to remove this product from your shopping bag?"
        cancelText="No"
        confirmText="Yes, remove"
        onCancel={() => {
          setIsRemoveModalVisible(false);
          setSelectedItemToRemove(null);
        }}
        onConfirm={() => {
          if (selectedItemToRemove) {
            const { productId, color, size } = selectedItemToRemove;
            void changeBag(() => removeFromBag(productId, color, size));
          }
          setIsRemoveModalVisible(false);
          setSelectedItemToRemove(null);
        }}
      />

      {/* Empty state */}
      {isBagEmpty ? (
        <EmptyState
          icon="bag-outline"
          title="Your bag is empty"
          message="Add a pair of shoes and they’ll show up here."
          actionLabel="Browse Products"
          onAction={() => router.replace("/tabs")}
        />
      ) : (
        <>
          <ScrollView showsVerticalScrollIndicator={false}>
            {bagLines.map((line) => (
              <BagItemRow
                key={`${line.item.productId}-${line.item.color}-${line.item.size}`}
                line={line}
                onIncrease={(item) =>
                  void changeBag(() =>
                    increaseQuantity(item.productId, item.color, item.size),
                  )
                }
                onDecrease={(item) =>
                  void changeBag(() =>
                    decreaseQuantity(item.productId, item.color, item.size),
                  )
                }
                onRequestRemove={(item) => {
                  setSelectedItemToRemove(item);
                  setIsRemoveModalVisible(true);
                }}
              />
            ))}
          </ScrollView>

          {/* Bottom Summary */}
          <View style={styles.summary}>
            {bagError ? (
              <Text accessibilityRole="alert" style={styles.bagError}>
                {bagError}
              </Text>
            ) : null}
            <View style={styles.totalRow}>
              <View>
                <Text style={styles.totalLabel}>Total price</Text>
              </View>

              <Text style={styles.totalPrice}>
                {formatCurrency(totalPrice)}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.checkoutButton}
              onPress={() => router.push("/checkout")}
            >
              <Text style={styles.checkoutButtonText}>Checkout</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
